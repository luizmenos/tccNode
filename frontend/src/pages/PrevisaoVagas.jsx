import { Canvas, useLoader } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { TextureLoader, CylinderGeometry, Mesh, BoxGeometry, MeshStandardMaterial } from "three";
import { useEffect, useMemo, useState } from "react";
import { CSG } from 'three-csg-ts';


async function CheckVagas() {
    const response = await fetch('http://localhost:3000/api/public/vacancy/');

    const data = await response.json();

    console.log(data);

    return ({
        ocupadas: data.ocupadas
    });
}


function usePrevisao(intervaloSegundos = 5, minutosPrevisao = 15) {
    const [dados, setDados] = useState(null);

    useEffect(() => {
        let mounted = true;

        async function load() {
            try {
                const res = await fetch(`http://localhost:3000/api/public/forecast?min=${minutosPrevisao}`);
                const data = await res.json();
                if (mounted) setDados(data);
            } catch (err) {
                console.error("Erro ao buscar previsão:", err);
            }
        }

        load(); // primeira chamada imediata
        const interval = setInterval(load, intervaloSegundos * 1000);

        return () => {
            mounted = false;
            clearInterval(interval);
        };
    }, [intervaloSegundos, minutosPrevisao]);

    return dados;
}

function Vaga({ ocupada, position }) {
    return (
        <group position={position}>
            {/* Chão da vaga */}
            <mesh>
                <boxGeometry args={[2, 0.1, 4]} />
                <meshStandardMaterial color={ocupada ? "red" : "green"} />
            </mesh>

            {/* Carro se ocupado */}
            {ocupada && (
                <group position={[0, 0.6, 0]}>
                    {/* Corpo principal do carro */}
                    <mesh position={[0, 0, 0]}>
                        <boxGeometry args={[1.5, 0.7, 2.5]} />
                        <meshStandardMaterial color="blue" />
                    </mesh>
                    {/* Cabine (parte superior) */}
                    <mesh position={[0, 0.5, -0.2]}>
                        <boxGeometry args={[1.2, 0.5, 1.5]} />
                        <meshStandardMaterial color="darkblue" />
                    </mesh>
                    {/* Rodas */}
                    {[
                        [-0.7, -0.3, 1],
                        [0.7, -0.3, 1],
                        [-0.7, -0.3, -1],
                        [0.7, -0.3, -1],
                    ].map((wheelPos, index) => (
                        <mesh key={index} position={wheelPos}>
                            <cylinderGeometry args={[0.25, 0.25, 0.4, 16]} />
                            <meshStandardMaterial color="black" />
                        </mesh>
                    ))}
                </group>
            )}
        </group>
    );
}

function Estrada() {
    const texture = useLoader(TextureLoader, "src/assets/images/textures/road.jpg");
    texture.wrapS = texture.wrapT = 1000;
    texture.repeat.set(3, 1);

    const colunas = 15;
    const larguraEstacionamento = colunas * 3;

    return (
        <mesh position={[larguraEstacionamento / 2, 0, -15]}>
            <boxGeometry args={[50, 0.1, 10]} />
            <meshStandardMaterial map={texture} />
        </mesh>
    );
}



function ParedeComJanela({ pos = [0, 0, 0], rotY = 0 }) {
    const texture = useLoader(TextureLoader, "src/assets/images/textures/wall.jpg");

    const meshCSG = useMemo(() => {
        const parede = new Mesh(new BoxGeometry(6, 5, 0.5));
        const janela = new Mesh(new BoxGeometry(3, 2, 0.6));

        const result = CSG.subtract(parede, janela);
        result.material = new MeshStandardMaterial({ map: texture });
        return result;
    }, [texture]);

    return <primitive object={meshCSG} position={pos} rotation={[0, rotY, 0]} />;
}

function ParedeComPorta({ pos = [0, 0, 0], rotY = 0 }) {
    const texture = useLoader(TextureLoader, "src/assets/images/textures/wall.jpg");

    const meshCSG = useMemo(() => {
        const parede = new Mesh(new BoxGeometry(6, 5, 0.5));
        const porta = new Mesh(new BoxGeometry(1.5, 3, 0.6));
        porta.position.set(0, -1, 0);
        porta.updateMatrix();

        const result = CSG.subtract(parede, porta);
        result.material = new MeshStandardMaterial({ map: texture });
        return result;
    }, [texture]);

    return <primitive object={meshCSG} position={pos} rotation={[0, rotY, 0]} />;
}

function Guarita() {
    const colunas = 15;
    const larguraEstacionamento = colunas * 3;
    const FRONT_Z = 3;
    const BACK_Z = -3;
    const SIDE_X = 3;

    return (
        <group position={[larguraEstacionamento / 2, 0, -7]}>


            {/* Telhado */}
            <mesh position={[0, 5.21, 0]}>
                <boxGeometry args={[7, 0.5, 7]} />
                <meshStandardMaterial color="black" />
            </mesh>

            {/* Painéis das portas */}
            <mesh position={[SIDE_X + 0.05, 1.5, 0]}>
                <boxGeometry args={[0.1, 3, 1.5]} />
                <meshStandardMaterial color="saddlebrown" />
            </mesh>
            <mesh position={[-SIDE_X - 0.05, 1.5, 0]}>
                <boxGeometry args={[0.1, 3, 1.5]} />
                <meshStandardMaterial color="saddlebrown" />
            </mesh>

            {/* Vidros das janelas */}
            <mesh position={[0, 2.5, FRONT_Z]}>
                <boxGeometry args={[3, 2, 0.05]} />
                <meshStandardMaterial color="lightblue" transparent opacity={0.6} depthWrite={false} />
            </mesh>
            <mesh position={[0, 2.5, BACK_Z]}>
                <boxGeometry args={[3, 2, 0.05]} />
                <meshStandardMaterial color="lightblue" transparent opacity={0.6} depthWrite={false} />
            </mesh>

            {/* Frente (com janela) */}
            <ParedeComJanela pos={[0, 2.5, 3]} />

            {/* Trás (com janela) */}
            <ParedeComJanela pos={[0, 2.5, -3]} />

            {/* Lateral direita (com porta) */}
            <ParedeComPorta pos={[3, 2.5, 0]} rotY={Math.PI / 2} />

            {/* Lateral esquerda (com porta) */}
            <ParedeComPorta pos={[-3, 2.5, 0]} rotY={Math.PI / 2} />
        </group>
    );
}

export default function PrevisaoVagas() {

    const [quantVagasOcupadas, setQuantVagasOcupadas] = useState(0);
    const TOTAL = 150;

    useEffect(() => {
        let mounted = true;
        async function load() {
            try {
                const res = await CheckVagas();
                if (!mounted) return;
                setQuantVagasOcupadas(Number(res?.ocupadas ?? 0));
            } catch (err) {
                console.error("Erro ao buscar vagas:", err);
                if (mounted) setQuantVagasOcupadas(0);
            }
        }
        load();
        const interval = setInterval(load, 5000);
        return () => { mounted = false; clearInterval(interval); };
    }, []);

    const vagas = useMemo(() => {
        const count = quantVagasOcupadas ?? 0;
        return Array.from({ length: TOTAL }, (_, i) => ({
            id: i + 1,
            ocupada: i < count,
        }))
    }, [quantVagasOcupadas]);

    const colunas = 15;
    const larguraEstacionamento = colunas * 3;
    const linhas = Math.ceil(vagas.length / colunas);
    const comprimentoEstacionamento = linhas * 5;

    const vagasOcupadas = vagas.filter(vaga => vaga.ocupada).length;
    const vagasDisponiveis = vagas.length - vagasOcupadas;

    if (quantVagasOcupadas === null) return <div>Carregando vagas...</div>;

    const previsao = usePrevisao(5, 15);


    return (
        <div className="position-relative vw-100 vh-100">
            <div
                className="position-absolute bottom-0 left-0 p-3 text-light text-center container-fluid"
                style={{
                    backgroundColor: "rgba(0,0,0,0.85)",
                    zIndex: 10
                }}
            >
                <div className="row align-items-center">

                    <div className="col-md-4 mb-3 mb-md-0 text-md-start text-center">
                        <img
                            className="img-fluid mb-2"
                            style={{
                                maxWidth: "150px",
                                filter: "brightness(0) grayscale(100%) invert(1)"
                            }}
                            src="src/assets/images/LogoVertical.png"
                        />
                        <h1 className="h4">Estacionamento</h1>
                    </div>

                    <div className="col-md-8">
                        <div className="row text-center">
                            <div className="col-4">
                                <h6>Total de Vagas</h6>
                                <span className="fw-bold">{vagas.length}</span>
                            </div>
                            <div className="col-4">
                                <h6>Ocupadas</h6>
                                <span className="fw-bold text-danger">{vagasOcupadas}</span>
                            </div>
                            <div className="col-4">
                                <h6>Disponíveis</h6>
                                <span className="fw-bold text-success">{vagasDisponiveis}</span>
                            </div>
                        </div>

                        {previsao && (
                            <div className="row text-center mt-3">
                                <div className="col-4">
                                    <h6>Tempo Médio Permanência</h6>
                                    <span className="fw-bold">{Math.round(previsao.tempoMedio)} min</span>
                                </div>
                                <div className="col-4"></div>
                                <div className="col-4">
                                    <h6>Prev. {previsao.em} min</h6>
                                    <span className="fw-bold text-success">{previsao.disponiveisPrevistos}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Canvas
                camera={{ position: [larguraEstacionamento / 2, 100, -60], fov: 50 }}
                style={{ width: "100%", height: "100%", display: "block" }}
            >
                <color attach="background" args={["#fff"]} />

                {/* Luzes */}
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 20, 10]} />

                <mesh position={[22.5, -0.1, 20]}>
                    <boxGeometry args={[50, 0.1, 60]} />
                    <meshStandardMaterial color="gray" />
                </mesh>

                {/* Grid de vagas */}
                {vagas.map((vaga, i) => {
                    const col = i % colunas;
                    const row = Math.floor(i / colunas);
                    return (
                        <Vaga
                            key={vaga.id}
                            ocupada={vaga.ocupada}
                            position={[col * 3 + 1.5, 0, row * 5 + 1]}
                        />
                    );
                })}

                {/* Guarita */}

                <Guarita />

                {/* Estrada com textura */}
                <Estrada />

                {/* Cancela de entrada (esquerda da guarita) */}
                <group position={[larguraEstacionamento / 2 - 6, 0, -12]}>
                    {/* Base */}
                    <mesh position={[0, 0.5, 0]}>
                        <boxGeometry args={[0.5, 1, 0.5]} />
                        <meshStandardMaterial color="white" />
                    </mesh>
                    {/* Barra */}
                    <mesh position={[2, 1, 0]}>
                        <boxGeometry args={[4, 0.2, 0.3]} />
                        <meshStandardMaterial color="red" />
                    </mesh>
                </group>

                {/* Cancela de saída (direita da guarita) */}
                <group position={[larguraEstacionamento / 2 + 6, 0, -12]}>
                    {/* Base */}
                    <mesh position={[0, 0.5, 0]}>
                        <boxGeometry args={[0.5, 1, 0.5]} />
                        <meshStandardMaterial color="white" />
                    </mesh>
                    {/* Barra */}
                    <mesh position={[-2, 1, 0]}>
                        <boxGeometry args={[4, 0.2, 0.3]} />
                        <meshStandardMaterial color="red" />
                    </mesh>
                </group>

                {/* Cercas laterais */}
                {/* Frente */}
                <mesh position={[larguraEstacionamento / 2, 1, -3]}>
                    <boxGeometry args={[larguraEstacionamento + 5, 2, 0.5]} />
                    <meshStandardMaterial color="darkgreen" />
                </mesh>
                {/* Trás */}
                <mesh position={[larguraEstacionamento / 2, 1, comprimentoEstacionamento - 1]}>
                    <boxGeometry args={[larguraEstacionamento + 5, 2, 0.5]} />
                    <meshStandardMaterial color="darkgreen" />
                </mesh>
                {/* Esquerda */}
                <mesh position={[-2.5, 1, comprimentoEstacionamento / 2 - 2]}>
                    <boxGeometry args={[0.5, 2, comprimentoEstacionamento + 2]} />
                    <meshStandardMaterial color="darkgreen" />
                </mesh>
                {/* Direita */}
                <mesh position={[larguraEstacionamento + 2.5, 1, comprimentoEstacionamento / 2 - 2]}>
                    <boxGeometry args={[0.5, 2, comprimentoEstacionamento + 2]} />
                    <meshStandardMaterial color="darkgreen" />
                </mesh>

                {/* Controles de câmera */}
                <OrbitControls target={[larguraEstacionamento / 2, 0, 0]} enablePan={false} />
            </Canvas>
        </div>
    );
}