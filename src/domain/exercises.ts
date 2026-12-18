export type Muscle =
  | 'pecho' | 'espalda' | 'hombros' | 'cuadriceps' | 'isquios'
  | 'gluteos' | 'biceps' | 'triceps' | 'gemelos' | 'core'

export const MUSCLES: { id: Muscle; label: string; priority: boolean }[] = [
  { id: 'pecho', label: 'Pecho', priority: true },
  { id: 'espalda', label: 'Espalda', priority: true },
  { id: 'hombros', label: 'Hombros', priority: true },
  { id: 'cuadriceps', label: 'Cuádriceps', priority: true },
  { id: 'isquios', label: 'Isquios', priority: true },
  { id: 'gluteos', label: 'Glúteos', priority: true },
  { id: 'biceps', label: 'Bíceps', priority: false },
  { id: 'triceps', label: 'Tríceps', priority: false },
  { id: 'gemelos', label: 'Gemelos', priority: false },
  { id: 'core', label: 'Core', priority: false }
]

export interface ExerciseDef {
  id: string
  name: string
  primary: Muscle
  secondary?: Muscle[]
  /** salto mínimo de carga recomendado */
  increment: number
  /** ejercicio multiarticular pesado: se le propone calentamiento por aproximación */
  compound?: boolean
  /** con barra olímpica: el calentamiento empieza con la barra vacía */
  bar?: boolean
  /** se registra en segundos (isométricos) en lugar de repeticiones */
  timed?: boolean
  /** calistenia: los kg son LASTRE (0 = solo tu peso) */
  bodyweight?: boolean
  /** se hace a una pierna/brazo: cada serie cuenta doble en el tiempo estimado */
  unilateral?: boolean
  tips?: string
}

export const EXERCISES: ExerciseDef[] = [
  // Pecho
  { id: 'bench', bar: true, name: 'Press banca con barra', primary: 'pecho', secondary: ['triceps'], increment: 2.5, compound: true, tips: 'Escápulas retraídas, pies firmes, la barra toca el pecho bajo control.' },
  { id: 'incline_bb', bar: true, name: 'Press inclinado con barra', primary: 'pecho', secondary: ['triceps'], increment: 2.5, compound: true, tips: 'Banco a 30°. Baja a la parte alta del pecho.' },
  { id: 'incline_db', name: 'Press inclinado con mancuernas', primary: 'pecho', secondary: ['triceps'], increment: 2, compound: true, tips: 'Banco a 30°. Estira abajo sin perder la retracción escapular.' },
  { id: 'db_bench', name: 'Press plano con mancuernas', primary: 'pecho', secondary: ['triceps'], increment: 2, compound: true, tips: 'Recorrido completo, codos a unos 45° del torso.' },
  { id: 'machine_chest', name: 'Press de pecho en máquina', primary: 'pecho', secondary: ['triceps'], increment: 5, tips: 'Ajusta el asiento para que los agarres queden a la altura del pecho medio.' },
  { id: 'dips', name: 'Fondos en paralelas', primary: 'pecho', secondary: ['triceps'], increment: 2.5, compound: true, tips: 'Inclina el torso hacia delante. Añade lastre si superas el rango.' },
  { id: 'cable_fly', name: 'Cruces en polea', primary: 'pecho', increment: 2.5, tips: 'Codos ligeramente flexionados y fijos; aprieta al cerrar.' },
  { id: 'pec_deck', name: 'Contractor (pec deck)', primary: 'pecho', increment: 5, tips: 'Busca el estiramiento atrás sin adelantar los hombros.' },
  // Espalda
  { id: 'pullup', name: 'Dominadas', primary: 'espalda', secondary: ['biceps'], increment: 2.5, compound: true, tips: 'Desde brazos estirados hasta barbilla por encima de la barra. Si superas el rango, añade lastre (anota solo el lastre en kg).' },
  { id: 'lat_pulldown', name: 'Jalón al pecho', primary: 'espalda', secondary: ['biceps'], increment: 5, tips: 'Lleva los codos hacia las costillas, sin balancear el torso.' },
  { id: 'neutral_pulldown', name: 'Jalón agarre neutro', primary: 'espalda', secondary: ['biceps'], increment: 5, tips: 'Agarre estrecho y neutro; estira completamente arriba.' },
  { id: 'bb_row', bar: true, name: 'Remo con barra', primary: 'espalda', secondary: ['biceps'], increment: 2.5, compound: true, tips: 'Torso a unos 45°, espalda neutra; lleva la barra al ombligo.' },
  { id: 'chest_row', name: 'Remo con apoyo en pecho', primary: 'espalda', secondary: ['biceps'], increment: 5, tips: 'Máquina o banco inclinado. Sin despegar el pecho del apoyo.' },
  { id: 'cable_row', name: 'Remo en polea baja', primary: 'espalda', secondary: ['biceps'], increment: 5, tips: 'Estira hacia delante y tira con los codos pegados.' },
  { id: 'db_row', name: 'Remo con mancuerna', primary: 'espalda', secondary: ['biceps'], increment: 2, unilateral: true, tips: 'Apoya rodilla y mano en el banco; lleva el codo hacia la cadera.' },
  // Hombros
  { id: 'ohp', bar: true, name: 'Press militar con barra de pie', primary: 'hombros', secondary: ['triceps'], increment: 2.5, compound: true, tips: 'Glúteos y abdomen apretados; la cabeza "atraviesa" al subir la barra.' },
  { id: 'db_shoulder', name: 'Press de hombro con mancuernas sentado', primary: 'hombros', secondary: ['triceps'], increment: 2, compound: true, tips: 'Banco casi vertical; baja hasta la altura de las orejas.' },
  { id: 'lat_raise', name: 'Elevaciones laterales con mancuernas', primary: 'hombros', increment: 1, tips: 'Sube hasta la línea de los hombros, guiando con los codos. Sin impulso.' },
  { id: 'cable_lat_raise', name: 'Elevación lateral en polea', primary: 'hombros', increment: 2.5, unilateral: true, tips: 'Polea baja, cable por delante o por detrás del cuerpo. Tensión constante.' },
  { id: 'rear_delt', name: 'Pájaros (deltoides posterior)', primary: 'hombros', increment: 2.5, tips: 'Contractor invertido o mancuernas. Brazos abiertos, sin juntar escápulas.' },
  { id: 'face_pull', name: 'Face pull', primary: 'hombros', secondary: ['espalda'], increment: 2.5, tips: 'Cuerda a la altura de la cara; separa las manos al final.' },
  // Pierna
  { id: 'belt_squat', name: 'Belt squat (sentadilla con cinturón)', primary: 'cuadriceps', secondary: ['gluteos'], increment: 2.5, compound: true, tips: 'Cinturón bien ajustado a la cadera y pies en la plataforma un poco por delante. Torso erguido, baja todo lo que puedas sin despegar los talones y sube empujando el suelo. No carga la columna.' },
  { id: 'squat', bar: true, name: 'Sentadilla trasera', primary: 'cuadriceps', secondary: ['gluteos'], increment: 2.5, compound: true, tips: 'Rompe el paralelo, rodillas siguiendo la punta de los pies, tronco firme.' },
  { id: 'hack', name: 'Sentadilla hack / péndulo', primary: 'cuadriceps', secondary: ['gluteos'], increment: 5, compound: true, tips: 'Recorrido profundo y controlado.' },
  { id: 'leg_press', name: 'Prensa de piernas', primary: 'cuadriceps', secondary: ['gluteos'], increment: 5, compound: true, tips: 'Baja hasta que la cadera vaya a despegarse del respaldo, no más.' },
  { id: 'bulgarian', name: 'Sentadilla búlgara', primary: 'cuadriceps', secondary: ['gluteos'], increment: 2, unilateral: true, tips: 'Anota el peso de UNA mancuerna. Series por pierna.' },
  { id: 'leg_ext', name: 'Extensión de cuádriceps', primary: 'cuadriceps', increment: 5, tips: 'Pausa de 1 s arriba; baja lento.' },
  { id: 'deadlift', bar: true, name: 'Peso muerto convencional', primary: 'isquios', secondary: ['gluteos', 'espalda'], increment: 2.5, compound: true, tips: 'Barra pegada a las piernas, espalda neutra, empuja el suelo.' },
  { id: 'rdl', bar: true, name: 'Peso muerto rumano', primary: 'isquios', secondary: ['gluteos'], increment: 2.5, compound: true, tips: 'Cadera atrás, rodillas semiflexionadas, baja hasta notar estiramiento en isquios.' },
  { id: 'lying_curl', name: 'Curl femoral tumbado', primary: 'isquios', increment: 2.5, tips: 'Cadera pegada al banco; baja lento.' },
  { id: 'seated_curl', name: 'Curl femoral sentado', primary: 'isquios', increment: 5, tips: 'Inclínate ligeramente hacia delante para estirar más el isquio.' },
  { id: 'hip_thrust', bar: true, name: 'Hip thrust', primary: 'gluteos', secondary: ['isquios'], increment: 5, compound: true, tips: 'Barbilla al pecho, pausa de 1 s arriba apretando glúteo.' },
  { id: 'calf_stand', name: 'Gemelo de pie', primary: 'gemelos', increment: 5, tips: 'Estira abajo 1-2 s; sube hasta la punta.' },
  { id: 'calf_seat', name: 'Gemelo sentado', primary: 'gemelos', increment: 5, tips: 'Rango completo con pausa abajo.' },
  // Brazos
  { id: 'ez_curl', name: 'Curl con barra Z', primary: 'biceps', increment: 2.5, tips: 'Codos quietos, sin balanceo.' },
  { id: 'incline_curl', name: 'Curl inclinado con mancuernas', primary: 'biceps', increment: 1, tips: 'Banco a 45°, brazos colgando por detrás del torso.' },
  { id: 'hammer', name: 'Curl martillo', primary: 'biceps', increment: 1, tips: 'Agarre neutro, sube alternando o a la vez.' },
  { id: 'pushdown', name: 'Extensión de tríceps en polea', primary: 'triceps', increment: 2.5, tips: 'Codos pegados al cuerpo; extiende por completo.' },
  { id: 'overhead_ext', name: 'Extensión de tríceps sobre la cabeza (polea)', primary: 'triceps', increment: 2.5, tips: 'De espaldas a la polea; busca el estiramiento detrás de la cabeza.' },
  { id: 'skull', name: 'Press francés', primary: 'triceps', increment: 2.5, tips: 'Barra Z hacia la frente o detrás de la cabeza; codos fijos.' },
  // Core
  { id: 'cable_crunch', name: 'Crunch en polea', primary: 'core', increment: 5, tips: 'Flexiona la columna, no la cadera.' },
  { id: 'hanging_raise', name: 'Elevación de piernas colgado', primary: 'core', increment: 0, tips: 'Sube la pelvis, sin balanceo.' },

  // ---- Variantes (por si la máquina o el banco están ocupados) ----
  // Pecho
  { id: 'smith_bench', name: 'Press banca en multipower', primary: 'pecho', secondary: ['triceps'], increment: 2.5, compound: true, tips: 'Banco centrado para que la barra baje al pecho medio. Anota el peso de los discos (la barra guiada pesa menos que una olímpica).' },
  { id: 'smith_incline', name: 'Press inclinado en multipower', primary: 'pecho', secondary: ['triceps'], increment: 2.5, compound: true, tips: 'Banco a 30°; la barra baja a la parte alta del pecho.' },
  { id: 'machine_incline', name: 'Press inclinado en máquina', primary: 'pecho', secondary: ['triceps'], increment: 5, tips: 'Asiento ajustado para empujar hacia arriba y adelante.' },
  { id: 'db_fly', name: 'Aperturas con mancuernas', primary: 'pecho', increment: 2, tips: 'Banco plano o inclinado, codos algo flexionados; baja hasta notar el estiramiento.' },
  { id: 'cable_fly_low', name: 'Cruces en polea de abajo arriba', primary: 'pecho', increment: 2.5, tips: 'Poleas abajo; sube las manos hasta la altura de la barbilla (pecho alto).' },
  { id: 'pushup', name: 'Flexiones (lastradas si hace falta)', primary: 'pecho', secondary: ['triceps'], increment: 2.5, tips: 'Con disco en la espalda o pies elevados para llegar al rango. Anota el lastre en kg (0 si no llevas).' },
  // Hombro
  { id: 'smith_ohp', name: 'Press militar en multipower', primary: 'hombros', secondary: ['triceps'], increment: 2.5, compound: true, tips: 'Sentado en banco casi vertical; la barra baja hasta la barbilla.' },
  { id: 'machine_shoulder', name: 'Press de hombro en máquina', primary: 'hombros', secondary: ['triceps'], increment: 5, tips: 'Agarres a la altura de las orejas al empezar.' },
  { id: 'machine_lat_raise', name: 'Elevación lateral en máquina', primary: 'hombros', increment: 2.5, tips: 'Codos apoyados en los rodillos; sube hasta la horizontal.' },
  { id: 'cable_rear', name: 'Cruce invertido en polea (deltoides posterior)', primary: 'hombros', increment: 2.5, tips: 'Poleas a la altura de los hombros, cables cruzados; abre los brazos hacia atrás.' },
  { id: 'db_rear', name: 'Pájaros con mancuernas en banco inclinado', primary: 'hombros', increment: 1, tips: 'Pecho apoyado en el banco, abre los brazos sin juntar escápulas.' },
  // Espalda
  { id: 'assisted_pullup', name: 'Dominadas asistidas en máquina', primary: 'espalda', secondary: ['biceps'], increment: 5, tips: 'Anota el peso de ASISTENCIA (cuanto menos, más difícil).' },
  { id: 'machine_row', name: 'Remo en máquina (agarre neutro)', primary: 'espalda', secondary: ['biceps'], increment: 5, tips: 'Pecho en el apoyo; lleva los codos atrás pegados al cuerpo.' },
  { id: 'tbar_row', name: 'Remo en T', primary: 'espalda', secondary: ['biceps'], increment: 2.5, compound: true, tips: 'Con apoyo de pecho si lo hay; espalda neutra.' },
  { id: 'pullover', name: 'Pullover en polea alta', primary: 'espalda', increment: 2.5, tips: 'Brazos casi rectos, lleva la barra o cuerda hasta los muslos.' },
  // Cuádriceps
  { id: 'smith_squat', name: 'Sentadilla en multipower', primary: 'cuadriceps', secondary: ['gluteos'], increment: 2.5, compound: true, tips: 'Pies un poco adelantados respecto a la barra; baja profundo.' },
  { id: 'goblet_squat', name: 'Sentadilla goblet', primary: 'cuadriceps', secondary: ['gluteos'], increment: 2, tips: 'Mancuerna pegada al pecho, codos por dentro de las rodillas.' },
  { id: 'walking_lunge', name: 'Zancadas caminando', primary: 'cuadriceps', secondary: ['gluteos'], increment: 2, unilateral: true, tips: 'Anota el peso de UNA mancuerna; reps por pierna.' },
  { id: 'smith_split', name: 'Zancada estática en multipower', primary: 'cuadriceps', secondary: ['gluteos'], increment: 2.5, unilateral: true, tips: 'Pie de atrás apoyado o en el suelo; baja vertical.' },
  // Isquios
  { id: 'db_rdl', name: 'Peso muerto rumano con mancuernas', primary: 'isquios', secondary: ['gluteos'], increment: 2, compound: true, tips: 'Anota el peso de UNA mancuerna. Mancuernas pegadas a las piernas.' },
  { id: 'smith_rdl', name: 'Peso muerto rumano en multipower', primary: 'isquios', secondary: ['gluteos'], increment: 2.5, compound: true, tips: 'Cadera atrás, barra rozando los muslos.' },
  { id: 'trap_bar', name: 'Peso muerto con barra hexagonal', primary: 'isquios', secondary: ['gluteos', 'cuadriceps'], increment: 2.5, compound: true, tips: 'Dentro de la barra, empuja el suelo con la espalda neutra.' },
  { id: 'back_ext', name: 'Hiperextensiones a 45°', primary: 'isquios', secondary: ['gluteos'], increment: 2.5, tips: 'Redondea un poco la espalda alta para cargar isquio y glúteo. Disco al pecho si hace falta.' },
  { id: 'standing_curl', name: 'Curl femoral de pie a una pierna', primary: 'isquios', increment: 2.5, unilateral: true, tips: 'Reps por pierna; cadera quieta.' },
  // Glúteo
  { id: 'smith_hip_thrust', name: 'Hip thrust en multipower', primary: 'gluteos', secondary: ['isquios'], increment: 5, compound: true, tips: 'Banco detrás, barra en la cadera; pausa arriba.' },
  { id: 'machine_hip_thrust', name: 'Hip thrust en máquina', primary: 'gluteos', secondary: ['isquios'], increment: 5, tips: 'Pausa de 1 s arriba apretando glúteo.' },
  { id: 'glute_bridge', name: 'Puente de glúteo con barra', primary: 'gluteos', secondary: ['isquios'], increment: 5, tips: 'Espalda en el suelo; recorrido corto y pausa arriba.' },
  { id: 'cable_kickback', name: 'Patada de glúteo en polea', primary: 'gluteos', increment: 2.5, unilateral: true, tips: 'Tobillera en la polea baja; lleva la pierna atrás sin arquear la lumbar.' },
  { id: 'abductor', name: 'Abductores en máquina', primary: 'gluteos', increment: 5, tips: 'Torso inclinado adelante para cargar más glúteo.' },
  // Brazos
  { id: 'db_curl', name: 'Curl con mancuernas', primary: 'biceps', increment: 1, tips: 'Supina la muñeca al subir.' },
  { id: 'cable_curl', name: 'Curl en polea', primary: 'biceps', increment: 2.5, tips: 'Codos fijos; tensión constante.' },
  { id: 'db_overhead_ext', name: 'Extensión de tríceps tras nuca con mancuerna', primary: 'triceps', increment: 1, tips: 'Sentado y con la espalda apoyada, una mancuerna con las dos manos detrás de la cabeza. Codos apuntando al techo; baja hasta notar el estiramiento.' },
  { id: 'db_kickback', name: 'Patada de tríceps con mancuerna', primary: 'triceps', increment: 1, unilateral: true, tips: 'Torso inclinado con apoyo en el banco, codo pegado al costado; extiende el brazo hacia atrás y aprieta 1 s. Reps por brazo.' },
  { id: 'plank', bodyweight: true, timed: true, name: 'Plancha', primary: 'core', increment: 0, tips: 'Antebrazos en el suelo, cuerpo recto, aprieta glúteos y abdomen. Anota los segundos.' },
  { id: 'ab_wheel', bodyweight: true, name: 'Rueda abdominal', primary: 'core', increment: 0, tips: 'De rodillas, avanza con la rueda sin hundir la lumbar y vuelve tirando con el abdomen.' },

  // ---- Calistenia (kg = lastre; 0 si solo tu peso) ----
  { id: 'bw_pullup', bodyweight: true, name: 'Dominadas estrictas', primary: 'espalda', secondary: ['biceps'], increment: 2.5, compound: true, tips: 'Desde brazos totalmente estirados hasta barbilla por encima de la barra, sin balanceo. Kg = lastre.' },
  { id: 'neg_pullup', bodyweight: true, name: 'Dominadas negativas (5 s)', primary: 'espalda', secondary: ['biceps'], increment: 2.5, tips: 'Sube con un salto o un banco y baja en 5 segundos controlados.' },
  { id: 'false_grip_hang', bodyweight: true, timed: true, name: 'Colgarse con agarre falso', primary: 'espalda', secondary: ['biceps'], increment: 0, tips: 'La muñeca por encima de la barra (agarre falso), brazos estirados y hombros activos. Clave para el muscle-up.' },
  { id: 'aus_row', bodyweight: true, name: 'Remo invertido (australiano)', primary: 'espalda', secondary: ['biceps'], increment: 2.5, tips: 'Barra a la altura de la cadera, cuerpo recto; lleva el pecho a la barra.' },
  { id: 'explosive_pullup', bodyweight: true, name: 'Dominadas explosivas al pecho', primary: 'espalda', secondary: ['biceps'], increment: 0, compound: true, tips: 'Tira lo más rápido posible para que la barra llegue al pecho (y luego al ombligo). Calidad antes que cantidad.' },
  { id: 'band_c2b', bodyweight: true, name: 'Dominadas al pecho con goma', primary: 'espalda', secondary: ['biceps'], increment: 0, tips: 'La goma en la barra bajo las rodillas o los pies. Barra al pecho en cada repetición.' },
  { id: 'kip_swing', bodyweight: true, name: 'Balanceo controlado en barra (kip swing)', primary: 'core', increment: 0, tips: 'Pasa de arco (pecho delante) a hueco (piernas delante) desde los hombros, sin doblar los brazos.' },
  { id: 'low_bar_transition', bodyweight: true, name: 'Transición en barra baja', primary: 'espalda', secondary: ['triceps'], increment: 0, tips: 'Barra a la altura del pecho, pies en el suelo: practica pasar de tirar a empujar con agarre falso.' },
  { id: 'neg_muscleup', bodyweight: true, name: 'Muscle-up negativo', primary: 'espalda', secondary: ['triceps'], increment: 0, compound: true, tips: 'Empieza arriba (encima de la barra) y baja lento pasando por la transición hasta colgar.' },
  { id: 'band_muscleup', bodyweight: true, name: 'Muscle-up con goma', primary: 'espalda', secondary: ['triceps'], increment: 0, compound: true, tips: 'Goma fuerte en la barra. Tirón explosivo hacia el ombligo y codos rápidos por encima.' },
  { id: 'muscle_up', bodyweight: true, name: 'Muscle-up', primary: 'espalda', secondary: ['triceps', 'pecho'], increment: 0, compound: true, tips: 'Balanceo, tirón explosivo a la cadera, transición rápida y fondo arriba. Descansa completo entre intentos.' },
  { id: 'bw_dips', bodyweight: true, name: 'Fondos en paralelas', primary: 'pecho', secondary: ['triceps'], increment: 2.5, compound: true, tips: 'Baja hasta que el hombro quede por debajo del codo. Kg = lastre.' },
  { id: 'explosive_dips', bodyweight: true, name: 'Fondos explosivos', primary: 'pecho', secondary: ['triceps'], increment: 0, tips: 'Sube lo más rápido posible, como si quisieras despegar las manos.' },
  { id: 'straight_bar_dip', bodyweight: true, name: 'Fondos en barra recta', primary: 'triceps', secondary: ['pecho'], increment: 0, tips: 'Encima de la barra, baja el pecho hacia ella y empuja. Es la parte final del muscle-up.' },
  { id: 'bw_pushup', bodyweight: true, name: 'Flexiones', primary: 'pecho', secondary: ['triceps'], increment: 0, tips: 'Cuerpo recto de cabeza a talones, pecho al suelo. Nunca al fallo: deja 2-3 en reserva.' },
  { id: 'diamond_pushup', bodyweight: true, name: 'Flexiones diamante', primary: 'triceps', secondary: ['pecho'], increment: 0, tips: 'Manos juntas formando un rombo bajo el pecho.' },
  { id: 'archer_pushup', bodyweight: true, name: 'Flexiones arqueras', primary: 'pecho', secondary: ['triceps'], increment: 0, unilateral: true, tips: 'Manos muy abiertas; baja hacia un lado con el otro brazo casi recto. Reps por lado.' },
  { id: 'pike_pushup', bodyweight: true, name: 'Flexiones pike (hombro)', primary: 'hombros', secondary: ['triceps'], increment: 0, tips: 'Cadera alta en V invertida; baja la cabeza entre las manos. Pies en un banco para más dificultad.' },
  { id: 'chinup', bodyweight: true, name: 'Dominadas supinas (chin-ups)', primary: 'espalda', secondary: ['biceps'], increment: 2.5, compound: true, tips: 'Palmas hacia ti, agarre al ancho de hombros. Cargan mucho el bíceps. Kg = lastre.' },
  { id: 'bw_curl', bodyweight: true, name: 'Curl de bíceps con tu peso (barra baja)', primary: 'biceps', increment: 0, tips: 'Barra a la altura del pecho, agarre supino y cuerpo inclinado; flexiona solo los codos llevando la frente a la barra. Más inclinado = más difícil.' },
  { id: 'bw_tri_ext', bodyweight: true, name: 'Extensión de tríceps con tu peso (barra baja)', primary: 'triceps', increment: 0, tips: 'Manos en una barra baja, cuerpo recto; dobla solo los codos llevando la frente bajo la barra y empuja de vuelta.' },
  { id: 'band_lateral', bodyweight: true, name: 'Elevaciones laterales con goma', primary: 'hombros', increment: 0, tips: 'Pisa la goma y sube los brazos hasta la altura de los hombros. Si se queda corta, hazlas a un brazo.' },
  { id: 'band_face_pull', bodyweight: true, name: 'Face pull con goma', primary: 'hombros', secondary: ['espalda'], increment: 0, tips: 'Goma enganchada a la altura de la cara; tira separando las manos y abriendo los codos.' },
  { id: 'wall_hs', bodyweight: true, timed: true, name: 'Pino en pared', primary: 'hombros', secondary: ['triceps'], increment: 0, tips: 'Pecho hacia la pared (entrando caminando con los pies), brazos bloqueados y empujando el suelo. Anota los segundos.' },
  { id: 'hspu_neg', bodyweight: true, name: 'Flexiones en pino negativas', primary: 'hombros', secondary: ['triceps'], increment: 0, tips: 'En pino contra la pared, baja la cabeza al suelo en 4-5 s. Sube con las piernas si aún no puedes empujar.' },
  { id: 'elevated_pike', bodyweight: true, name: 'Flexiones pike con pies elevados', primary: 'hombros', secondary: ['triceps'], increment: 0, tips: 'Pies en un banco o cajón y cadera alta: cuanto más vertical, más se parece al press militar.' },
  { id: 'hollow', bodyweight: true, timed: true, name: 'Hollow hold', primary: 'core', increment: 0, tips: 'Tumbado, lumbar pegada al suelo, piernas y hombros despegados. Anota los segundos.' },
  { id: 'lsit', bodyweight: true, timed: true, name: 'L-sit en paralelas', primary: 'core', increment: 0, tips: 'Brazos bloqueados, piernas estiradas al frente (o recogidas si no llegas). Anota los segundos.' }
]

const byId = new Map(EXERCISES.map(e => [e.id, e]))

export function getExercise(id: string): ExerciseDef {
  return byId.get(id) ?? { id, name: id, primary: 'core', increment: 2.5 }
}

/** Variantes recomendadas de cada ejercicio del plan, de la más parecida a la menos. */
export const VARIANTS: Record<string, string[]> = {
  bench: ['smith_bench', 'db_bench', 'machine_chest'],
  incline_bb: ['smith_incline', 'incline_db', 'machine_incline'],
  incline_db: ['incline_bb', 'smith_incline', 'machine_incline'],
  db_bench: ['bench', 'machine_chest', 'smith_bench'],
  machine_chest: ['db_bench', 'smith_bench', 'bench'],
  dips: ['machine_chest', 'db_bench', 'pushup'],
  cable_fly: ['pec_deck', 'db_fly', 'cable_fly_low'],
  pec_deck: ['cable_fly', 'db_fly', 'cable_fly_low'],
  ohp: ['smith_ohp', 'db_shoulder', 'machine_shoulder'],
  db_shoulder: ['machine_shoulder', 'smith_ohp', 'ohp'],
  lat_raise: ['cable_lat_raise', 'machine_lat_raise'],
  cable_lat_raise: ['lat_raise', 'machine_lat_raise'],
  rear_delt: ['db_rear', 'cable_rear', 'face_pull'],
  face_pull: ['cable_rear', 'rear_delt', 'db_rear'],
  pullup: ['assisted_pullup', 'lat_pulldown', 'neutral_pulldown'],
  lat_pulldown: ['neutral_pulldown', 'pullup', 'assisted_pullup'],
  neutral_pulldown: ['lat_pulldown', 'assisted_pullup', 'pullup'],
  bb_row: ['tbar_row', 'chest_row', 'db_row'],
  chest_row: ['machine_row', 'tbar_row', 'db_row'],
  cable_row: ['machine_row', 'chest_row', 'db_row'],
  db_row: ['cable_row', 'machine_row', 'chest_row'],
  belt_squat: ['hack', 'smith_squat', 'leg_press', 'squat', 'goblet_squat'],
  squat: ['belt_squat', 'smith_squat', 'hack'],
  hack: ['belt_squat', 'leg_press', 'smith_squat'],
  leg_press: ['hack', 'belt_squat', 'smith_squat'],
  bulgarian: ['smith_split', 'walking_lunge', 'goblet_squat'],
  leg_ext: ['goblet_squat', 'smith_split'],
  rdl: ['db_rdl', 'smith_rdl', 'back_ext'],
  deadlift: ['trap_bar', 'rdl', 'smith_rdl'],
  lying_curl: ['seated_curl', 'standing_curl'],
  seated_curl: ['lying_curl', 'standing_curl'],
  hip_thrust: ['smith_hip_thrust', 'machine_hip_thrust', 'glute_bridge'],
  ez_curl: ['db_curl', 'cable_curl'],
  incline_curl: ['db_curl', 'cable_curl'],
  hammer: ['db_curl', 'cable_curl'],
  pushdown: ['overhead_ext', 'db_overhead_ext', 'skull'],
  overhead_ext: ['db_overhead_ext', 'pushdown', 'skull'],
  skull: ['overhead_ext', 'db_overhead_ext', 'pushdown'],
  back_ext: ['db_rdl', 'smith_rdl', 'lying_curl'],
  abductor: ['cable_kickback', 'glute_bridge'],
  cable_fly_low: ['cable_fly', 'pec_deck', 'db_fly']
}

/** Variantes recomendadas (sin el ejercicio actual) y otros ejercicios del mismo músculo. */
export function swapOptions(baseId: string, currentId: string): { variants: ExerciseDef[]; others: ExerciseDef[] } {
  const ids = [baseId, ...(VARIANTS[baseId] ?? [])].filter((id, i, a) => a.indexOf(id) === i && id !== currentId)
  const variants = ids.map(getExercise)
  const others = alternativesFor(baseId).filter(e => e.id !== currentId && !ids.includes(e.id))
  return { variants, others }
}

/** Ejercicios que trabajan el mismo músculo principal (para sustituir uno por otro). */
export function alternativesFor(id: string): ExerciseDef[] {
  const ex = getExercise(id)
  return EXERCISES.filter(e => e.primary === ex.primary && e.id !== id)
}

/** Ejercicios básicos que se trabajan por porcentaje del 1RM. */
export const RM_LIFTS = ['belt_squat', 'bench', 'deadlift', 'ohp'] as const
