import { DLC_JOURNAL_ENTRIES } from './dlcContent';
import { DLC2_JOURNAL_ENTRIES } from './dlc2Content';

export interface JournalEntry {
  id: string;
  name: string;
  title: string;
  kind: 'friend' | 'enemy';
  area: string;
  sprite: string;
  isBoss?: boolean;
  description: string;
  note: string;
}

export const JOURNAL_ENTRIES: JournalEntry[] = [
  // --- AMIGOS ---
  {
    id: 'lira',
    name: 'Lira',
    title: 'Guardiana de las Polillas',
    kind: 'friend',
    area: 'Ruinas de Ceniza',
    sprite: 'lira',
    description:
      'Una polilla serena que jamás abandonó las ruinas. Conserva viva la memoria de la lluvia y habla con dulzura a cada portador de máscara que despierta abajo.',
    note: 'Siempre observa si eres capaz de escuchar antes de desenfundar.',
  },
  {
    id: 'scribe',
    name: 'Escriba Muda',
    title: 'Talladora de Piedra',
    kind: 'friend',
    area: 'Ruinas de Ceniza',
    sprite: 'scribe',
    description:
      'Pasó siglos cincelando consejos en las paredes grises. Aunque no pronuncia sonido alguno, sus manos conocen el eco de cada duelo antiguo.',
    note: 'Fue quien señaló la grieta secreta tras el muro del este.',
  },
  {
    id: 'tilo',
    name: 'Tilo',
    title: 'Cartógrafo del Bosque',
    kind: 'friend',
    area: 'Bosque de Papel',
    sprite: 'tilo',
    description:
      'Viajero de humor seco que tararea melodías bajas mientras dibuja mapas sobre hojas secas. Prepara té amargo de corteza y advierte con respeto a quienes pasan.',
    note: 'Sus palabras cambian según el destino que hayas dado a Mora.',
  },
  {
    id: 'nube',
    name: 'Nube',
    title: 'Zorro de Origami',
    kind: 'friend',
    area: 'Bosque de Papel',
    sprite: 'nube',
    description:
      'Pequeña criatura doblada en papel blanco con paciencia infinita. Recuerda a las viejas tejedoras y guarda gotas dulces de néctar entre sus pliegues.',
    note: 'Agradece mucho que le acaricies las orejas en silencio.',
  },
  {
    id: 'campana',
    name: 'Campana',
    title: 'Bronce Agrietado',
    kind: 'friend',
    area: 'Relojería Hundida',
    sprite: 'campana',
    description:
      'Una antigua campana que solo conserva tres recuerdos: la lluvia, la despedida y el silencio. Su timbre guía a quienes buscan el Minuto Cero.',
    note: 'Guarda la pista para encontrar la Llave de Cuerda.',
  },
  {
    id: 'kairo',
    name: 'Kairo',
    title: 'Autómata Vigía',
    kind: 'friend',
    area: 'Relojería Hundida',
    sprite: 'kairo',
    description:
      'Viejo relojero de hierro cansado de contar siglos vacíos. Sigue comprendiendo por qué Cronos custodia el sueño del rey sin descanso.',
    note: 'Te enseña a saltar las ondas del suelo y a confiar en tu guardia.',
  },
  {
    id: 'echo',
    name: 'Tu Eco',
    title: 'Reflejo de la Vasija',
    kind: 'friend',
    area: 'Santuario del Silencio',
    sprite: 'echo',
    description:
      'Una sombra pálida con tu misma máscara y tus mismos cuernos curvados. Guarda el peso silencioso de todas tus decisiones antes del trono.',
    note: 'No juzga con ira: solo muestra quién fuiste en el camino.',
  },
  {
    id: 'bruma',
    name: 'Bruma',
    title: 'Botánica de Espinas',
    kind: 'friend',
    area: 'Bosque de Papel',
    sprite: 'bruma',
    description:
      'Estudiosa solitaria de las zarzas blancas que custodian el camino a la cripta. Sabe cómo despertar las runas del Taller.',
    note: 'Guarda flores pálidas para quienes aún respetan el bosque.',
  },
  {
    id: 'soren',
    name: 'Soren',
    title: 'El Forjador Ciego',
    kind: 'friend',
    area: 'Galerías de Sal',
    sprite: 'soren',
    description:
      'Herrero incansable que reconoce el temple de un aguijón solo por su sonido al vibrar contra la piedra.',
    note: 'Conoce la leyenda de las dos armaduras ocultas en las profundidades.',
  },
  {
    id: 'olivia',
    name: 'Olivia',
    title: 'La Archivera',
    kind: 'friend',
    area: 'Relojería Hundida',
    sprite: 'olivia',
    description:
      'Custodia de los registros del reloj. Lleva años ordenando nombres de quienes cruzaron antes que tú hacia el trono.',
    note: 'Advierte que las tres campanas del campanario guardan un arma.',
  },
  {
    id: 'sereno',
    name: 'Sereno',
    title: 'Peregrino de Mármol',
    kind: 'friend',
    area: 'Santuario del Silencio',
    sprite: 'sereno',
    description:
      'Viajero cansado que descansa en la escalinata antes del último banco. Asegura que el Rey aprendió cada técnica del valle.',
    note: 'Respeta a quienes llegaron hasta aquí sin rendirse.',
  },

  // --- ENEMIGOS Y JEFES ---
  {
    id: 'moth',
    name: 'Polilla Errante',
    title: 'Hija del Polvo',
    kind: 'enemy',
    area: 'Ruinas de Ceniza',
    sprite: 'moth',
    description:
      'Pequeño espíritu alado atraído por la luz tenue de tu máscara. Embiste por miedo, pero baja la guardia si envainas tu aguijón.',
    note: 'Táctica: sus orbes se pueden parar con Z o esquivar con Shift.',
  },
  {
    id: 'ink_wraith',
    name: 'Espectro de Tinta',
    title: 'Página Perdida',
    kind: 'enemy',
    area: 'Bosque de Papel',
    sprite: 'ink_wraith',
    description:
      'Silueta nacida de versos inconclusos que se desprendieron de los árboles blancos. Anhela que alguien detenga la mirada en su historia.',
    note: 'Táctica: cuando brille la línea punteada, prepara el Parry.',
  },
  {
    id: 'pendulum',
    name: 'Péndulo Roto',
    title: 'Autómata del Eje',
    kind: 'enemy',
    area: 'Relojería Hundida',
    sprite: 'pendulum',
    description:
      'Mecanismo de bronce al que le falta un diente en el corazón. Oscila sin pausa buscando recuperar un compás que le devuelva la calma.',
    note: 'Táctica: salta sus ondas bajas con W/Espacio.',
  },
  {
    id: 'mora',
    name: 'MORA',
    title: 'Guardiana del Umbral',
    kind: 'enemy',
    area: 'Ruinas de Ceniza',
    sprite: 'mora',
    isBoss: true,
    description:
      'Portadora de un farol antiguo que nunca se apaga. Protege el arco norte para impedir que otros sufran el invierno que devoró al valle.',
    note: 'Jefe I · Libérala con Vínculo o enfréntala con cortes dobles y Parry.',
  },
  {
    id: 'vesper',
    name: 'VÍSPERA',
    title: 'El Sastre de Sombras',
    kind: 'enemy',
    area: 'Bosque de Papel',
    sprite: 'vesper',
    isBoss: true,
    description:
      'Maestro costurero que teje hilos blancos entre las ramas para que la noche no se rasgue. Cada aguja suya lleva la firma de un reino olvidado.',
    note: 'Jefe II · Cortar el nudo reduce la fuerza de sus embestidas.',
  },
  {
    id: 'chronos',
    name: 'CRONOS',
    title: 'El Vigía de Hierro',
    kind: 'enemy',
    area: 'Relojería Hundida',
    sprite: 'chronos',
    isBoss: true,
    description:
      'Centinela monumental encadenado a la hora eterna. Golpea la arena levantando ondas y lanzando engranajes para que el rey no despierte jamás.',
    note: 'Jefe III · Salta sus ondas de choque y devuelve los engranajes con Parry.',
  },
  {
    id: 'aurelio',
    name: 'AURELIO',
    title: 'El Rey de Ceniza',
    kind: 'enemy',
    area: 'Santuario del Silencio',
    sprite: 'aurelio',
    isBoss: true,
    description:
      'Monarca agotado que selló la última llama dentro de su pecho para frenar el olvido. Espera a alguien capaz de compartir su carga o romper el silencio.',
    note: 'Jefe Final · Con las tres reliquias desbloquea el Final Verdadero.',
  },
  {
    id: 'salt_beetle',
    name: 'Escarabajo de Sal',
    title: 'Caparazón Blanco',
    kind: 'enemy',
    area: 'Galerías de Sal',
    sprite: 'salt_beetle',
    description:
      'Criatura acorazada de los túneles cristalinos. Lanza fragmentos rodantes y levanta espinas de sal bajo tus pies.',
    note: 'Táctica: sus golpes se neutralizan bien con salto y Parry.',
  },
  {
    id: 'thorn_stalker',
    name: 'Acechador de Espinas',
    title: 'Sombra de Zarzal',
    kind: 'enemy',
    area: 'Bosque de Papel',
    sprite: 'thorn_stalker',
    description:
      'Depredador silencioso que se camufla entre hojas secas. Brota olas de púas y embiste cuando te acercas.',
    note: 'Táctica: alterna esquiva lateral y saltos cortos.',
  },
  {
    id: 'bell_wisp',
    name: 'Ánima de Campana',
    title: 'Taido Errante',
    kind: 'enemy',
    area: 'Relojería Hundida',
    sprite: 'bell_wisp',
    description:
      'Espíritu nacido del último tañido del campanario. Dispara anillos resonantes y orbes en espiral.',
    note: 'Táctica: aprovecha el Parry en los anillos para llenar Eco.',
  },
  {
    id: 'umbra',
    name: 'UMBRA',
    title: 'El Centinela Sin Nombre',
    kind: 'enemy',
    area: 'Cripta de Umbra (Secreto)',
    sprite: 'umbra',
    isBoss: true,
    description:
      'Sombra de otro caballero que nunca abandonó el valle. Su técnica rivaliza con la tuya en velocidad y precisión.',
    note: 'Jefe Secreto · Recompensa: Agujón de Escarcha (+10 ATK).',
  },
  {
    id: 'velora',
    name: 'VÉLORA',
    title: 'La Dama de Sal',
    kind: 'enemy',
    area: 'Bóveda de Sal (Secreto)',
    sprite: 'velora',
    isBoss: true,
    description:
      'Guardiana de cristal que custodian la armadura real tras la puerta de espina. Lucha con elegancia feroz.',
    note: 'Jefe Secreto · Recompensa: Coraza de Ébano (+18 HP, +3 DEF).',
  },
  ...DLC_JOURNAL_ENTRIES,
  ...DLC2_JOURNAL_ENTRIES,
];

export const JOURNAL_MAP: Record<string, JournalEntry> = Object.fromEntries(
  JOURNAL_ENTRIES.map((e) => [e.id, e])
);
