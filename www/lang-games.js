/* French, Spanish and Portuguese texts of the games corner and the search page.
   Their code holds Arabic and English only (Fe, Vt); MWX(english) returns the text in the app language, or the English when a text is missing. */
(function () {
  const D = `
King|Roi|Rey|Rei
Queen|Dame|Dama|Dama
Rook|Tour|Torre|Torre
Bishop (elephant)|Fou|Alfil|Bispo
Knight|Cavalier|Caballo|Cavalo
Pawn|Pion|Peón|Peão
Setting up the pieces…|Mise en place des pièces…|Colocando las piezas…|A colocar as peças…
🎉 Checkmate! You won|🎉 Échec et mat ! Tu as gagné|🎉 ¡Jaque mate! Has ganado|🎉 Xeque-mate! Ganhaste
Checkmate! The computer won. Try again|Échec et mat ! L’ordinateur a gagné. Réessaie|¡Jaque mate! Ha ganado el ordenador. Inténtalo otra vez|Xeque-mate! O computador ganhou. Tenta outra vez
Checkmate! Winner: |Échec et mat ! Gagnant : |¡Jaque mate! Gana: |Xeque-mate! Vencedor: 
Draw by stalemate|Partie nulle : pat|Tablas por ahogado|Empate por afogamento
Draw: fifty moves without a capture or pawn move|Partie nulle : cinquante coups sans prise ni coup de pion|Tablas: cincuenta jugadas sin capturas ni movimientos de peón|Empate: cinquenta lances sem captura nem movimento de peão
Draw by threefold repetition|Partie nulle : position répétée trois fois|Tablas por triple repetición|Empate por tripla repetição
Draw: not enough pieces to checkmate|Partie nulle : pas assez de pièces pour mater|Tablas: no hay piezas suficientes para dar mate|Empate: peças insuficientes para dar mate
Check! |Échec ! |¡Jaque! |Xeque! 
The computer is thinking…|L’ordinateur réfléchit…|El ordenador está pensando…|O computador está a pensar…
Computer is thinking…|L’ordinateur réfléchit…|El ordenador está pensando…|O computador está a pensar…
Your turn: tap one of your white pieces|À toi : touche une de tes pièces blanches|Tu turno: toca una de tus piezas blancas|A tua vez: toca numa das tuas peças brancas
Turn: |Au tour de : |Turno: |Vez de: 
 (white)| (blancs)| (blancas)| (brancas)
 (black)| (noirs)| (negras)| (pretas)
Your pawn reached the last rank: choose a piece|Ton pion a atteint la dernière rangée : choisis une pièce|Tu peón llegó a la última fila: elige una pieza|O teu peão chegou à última fila: escolhe uma peça
This piece cannot move right now|Cette pièce ne peut pas bouger pour l’instant|Esta pieza no se puede mover ahora|Esta peça não se pode mover agora
: tap a glowing square| : touche une case lumineuse|: toca una casilla iluminada|: toca numa casa iluminada
New game|Nouvelle partie|Nueva partida|Novo jogo
Undo|Annuler|Deshacer|Anular
Hint|Indice|Pista|Dica
Looking for a good move…|Recherche d’un bon coup…|Buscando una buena jugada…|À procura de uma boa jogada…
 to | vers | a | para 
Could not load the pieces|Impossible de charger les pièces|No se pudieron cargar las piezas|Não foi possível carregar as peças
Roll the die|Lancer le dé|Lanzar el dado|Lançar o dado
New round|Nouvelle manche|Nueva ronda|Nova ronda
The computer is rolling…|L’ordinateur lance le dé…|El ordenador lanza el dado…|O computador lança o dado…
Your turn: roll the die|À toi : lance le dé|Tu turno: lanza el dado|A tua vez: lança o dado
Three sixes in a row: turn passes|Trois 6 de suite : le tour passe|Tres seises seguidos: pasa el turno|Três seis seguidos: passa a vez
Computer rolled |L’ordinateur a fait |El ordenador sacó |O computador tirou 
You rolled |Tu as fait |Has sacado |Tiraste 
No 6: turn passes|Pas de 6 : le tour passe|No hay 6: pasa el turno|Sem 6: passa a vez
No move possible|Aucun coup possible|Ningún movimiento posible|Nenhum movimento possível
Extra roll after the move|Un lancer de plus après le coup|Lanzas otra vez después de mover|Mais um lançamento depois da jogada
: tap a glowing piece| : touche un pion lumineux|: toca una ficha iluminada|: toca numa peça iluminada
Tap a glowing piece|Touche un pion lumineux|Toca una ficha iluminada|Toca numa peça iluminada
Rival piece sent home!|Pion adverse renvoyé à la maison !|¡Ficha rival enviada a casa!|Peça adversária enviada para casa!
🎉 You won!|🎉 Tu as gagné !|🎉 ¡Has ganado!|🎉 Ganhaste!
The computer won. Try again|L’ordinateur a gagné. Réessaie|Ha ganado el ordenador. Inténtalo otra vez|O computador ganhou. Tenta outra vez
Winner: |Gagnant : |Gana: |Vencedor: 
Roll again!|Relance !|¡Lanza otra vez!|Lança outra vez!
to square |vers la case |a la casilla |para a casa 
You need exactly |Il te faut exactement |Necesitas exactamente |Precisas de exatamente 
 to reach 100| pour atteindre 100| para llegar a 100| para chegar a 100
Great! A ladder lifts you to |Super ! Une échelle te monte à la case |¡Genial! Una escalera te sube a la casilla |Boa! Uma escada leva-te à casa 
Oh no! A snake takes you down to |Oh non ! Un serpent te fait descendre à la case |¡Oh, no! Una serpiente te baja a la casilla |Oh, não! Uma cobra leva-te à casa 
Easy|Facile|Fácil|Fácil
Medium|Moyen|Medio|Médio
Hard|Difficile|Difícil|Difícil
vs computer|contre l’ordinateur|contra el ordenador|contra o computador
Two players|Deux joueurs|Dos jugadores|Dois jogadores
You|Toi|Tú|Tu
Computer|Ordinateur|Ordenador|Computador
Player 1|Joueur 1|Jugador 1|Jogador 1
Player 2|Joueur 2|Jugador 2|Jogador 2
This device does not support 3D graphics. Try the maths puzzles.|Cet appareil n’affiche pas la 3D. Essaie les énigmes mathématiques.|Este dispositivo no admite gráficos 3D. Prueba los acertijos matemáticos.|Este dispositivo não suporta gráficos 3D. Experimenta os enigmas matemáticos.
Your turn|À toi|Tu turno|A tua vez
A draw|Égalité|Empate|Empate
Your turn: pick a column|À toi : choisis une colonne|Tu turno: elige una columna|A tua vez: escolhe uma coluna
Your turn: pick a piece|À toi : choisis un pion|Tu turno: elige una ficha|A tua vez: escolhe uma peça
You must capture|Tu dois prendre|Debes capturar|Tens de capturar
Pieces move diagonally forward. Capturing is compulsory, and several pieces can be taken in a chain of jumps. A piece that reaches the far row becomes a king and moves both ways.|Les pions avancent en diagonale. La prise est obligatoire, et on peut prendre plusieurs pions à la suite. Un pion qui atteint la dernière rangée devient dame et se déplace dans les deux sens.|Las fichas avanzan en diagonal. Capturar es obligatorio y se pueden tomar varias fichas seguidas. La ficha que llega a la última fila se convierte en dama y se mueve en ambos sentidos.|As peças avançam na diagonal. A captura é obrigatória e podem tomar-se várias peças seguidas. A peça que chega à última fila torna-se dama e move-se nos dois sentidos.
Solo|Seul|Solo|Sozinho
Up to 5|Jusqu’à 5|Hasta 5|Até 5
Up to 9|Jusqu’à 9|Hasta 9|Até 9
Up to 12|Jusqu’à 12|Hasta 12|Até 12
Best: |Record : |Récord: |Recorde: 
Time's up! Correct answers: |C’est fini ! Bonnes réponses : |¡Se acabó el tiempo! Respuestas correctas: |Acabou o tempo! Respostas certas: 
 — a new record! 🏆| : nouveau record ! 🏆| : ¡nuevo récord! 🏆| : novo recorde! 🏆
Again|Rejouer|Otra vez|Outra vez
Target|Cible|Objetivo|Alvo
Solution|Solution|Solución|Solução
One solution: |Une solution : |Una solución: |Uma solução: 
New puzzle|Nouvelle énigme|Nuevo reto|Novo enigma
Pick a number, an operation, then another number to make a new one. Reach the target. Your wins: |Choisis un nombre, une opération, puis un autre nombre pour en former un nouveau. Atteins la cible. Tes victoires : |Elige un número, una operación y otro número para formar uno nuevo. Llega al objetivo. Tus victorias: |Escolhe um número, uma operação e outro número para formar um novo. Chega ao alvo. As tuas vitórias: 
Division must have no remainder|La division doit tomber juste|La división debe ser exacta|A divisão tem de ser exata
No negative numbers here|Pas de nombres négatifs ici|Aquí no hay números negativos|Aqui não há números negativos
Well done! You hit the target|Bravo ! Tu as atteint la cible|¡Bien hecho! Has llegado al objetivo|Muito bem! Atingiste o alvo
Computer's turn…|Au tour de l’ordinateur…|Turno del ordenador…|Vez do computador…
Mistakes: |Erreurs : |Errores: |Erros: 
Well done! Puzzle solved|Bravo ! Grille résolue|¡Bien hecho! Sudoku resuelto|Muito bem! Sudoku resolvido
Preparing the puzzle…|Préparation de la grille…|Preparando el sudoku…|A preparar o sudoku…
Score|Score|Puntos|Pontos
Swipe to move the tiles. Two equal tiles merge into their sum. Can you reach 2048?|Fais glisser pour déplacer les tuiles. Deux tuiles égales fusionnent en leur somme. Atteindras-tu 2048 ?|Desliza para mover las fichas. Dos fichas iguales se unen en su suma. ¿Llegarás a 2048?|Desliza para mover as peças. Duas peças iguais juntam-se na sua soma. Consegues chegar a 2048?
You reached 2048! Keep going if you like|Tu as atteint 2048 ! Continue si tu veux|¡Has llegado a 2048! Sigue si quieres|Chegaste a 2048! Continua se quiseres
No more moves. Score: |Plus de coups possibles. Score : |No quedan movimientos. Puntos: |Não há mais jogadas. Pontos: 
Break time|Pause|Descanso|Pausa
How to play|Règles du jeu|Cómo se juega|Como se joga
Got it, let’s play|Compris, on joue|Entendido, a jugar|Percebi, vamos jogar
Today's break time is over|La pause du jour est terminée|El descanso de hoy ha terminado|A pausa de hoje terminou
Well done! You played for twenty minutes today. The games open again tomorrow. Now it is study time. Good luck!|Bravo ! Tu as joué vingt minutes aujourd’hui. Les jeux rouvrent demain. C’est maintenant l’heure de travailler. Bon courage !|¡Bien hecho! Hoy has jugado veinte minutos. Los juegos se abren de nuevo mañana. Ahora toca estudiar. ¡Suerte!|Muito bem! Jogaste vinte minutos hoje. Os jogos voltam a abrir amanhã. Agora é hora de estudar. Boa sorte!
Back to studying|Retour au travail|Volver a estudiar|Voltar ao estudo
A little fun, then back to studying|Un peu de détente, puis on reprend le travail|Un rato de diversión y luego a estudiar|Um pouco de diversão e depois voltamos ao estudo
Today's break time is over. Come back tomorrow.|La pause du jour est terminée. Reviens demain.|El descanso de hoy ha terminado. Vuelve mañana.|A pausa de hoje terminou. Volta amanhã.
3D board games|Jeux de plateau en 3D|Juegos de mesa en 3D|Jogos de tabuleiro em 3D
Maths puzzles and challenges|Énigmes et défis mathématiques|Acertijos y retos matemáticos|Enigmas e desafios de matemática
Play is limited to twenty minutes a day for each profile, and resets every day.|Le temps de jeu est de vingt minutes par jour et par profil. Il se renouvelle chaque jour.|El tiempo de juego es de veinte minutos al día por perfil y se renueva cada día.|O tempo de jogo é de vinte minutos por dia e por perfil e renova-se todos os dias.
X and O|Morpion|Tres en raya|Jogo do galo
Three in a row|Trois à la suite|Tres en línea|Três em linha
Four in a row|Puissance 4|Cuatro en raya|Quatro em linha
Drop discs, connect four|Aligne quatre jetons|Suelta fichas y une cuatro|Larga fichas e junta quatro
Draughts|Dames|Damas|Damas
Jump over your rival|Saute par-dessus l’adversaire|Salta sobre tu rival|Salta por cima do adversário
Times-table race|Course aux tables|Carrera de tablas|Corrida da tabuada
Answer faster than your rival|Réponds plus vite que l’adversaire|Responde antes que tu rival|Responde antes do adversário
Make the number|Le compte est bon|Forma el número|Forma o número
With the four operations|Avec les quatre opérations|Con las cuatro operaciones|Com as quatro operações
Memory cards|Memory|Cartas de memoria|Cartas de memória
Match each sum to its answer|Associe chaque calcul à son résultat|Une cada cálculo con su resultado|Junta cada cálculo ao resultado
Sudoku|Sudoku|Sudoku|Sudoku
The classic number puzzle|La célèbre grille de chiffres|El clásico de los números|O clássico dos números
Merge matching tiles|Fusionne les tuiles égales|Une las fichas iguales|Junta as peças iguais
Chess|Échecs|Ajedrez|Xadrez
Sculpted king, queen, elephant and horse|Pièces sculptées réalistes|Piezas esculpidas y realistas|Peças esculpidas e realistas
Ludo|Petits chevaux|Parchís|Ludo
Race four pieces home|Ramène tes quatre pions|Lleva tus cuatro fichas a la meta|Leva as quatro peças à meta
Snakes and ladders|Serpents et échelles|Serpientes y escaleras|Cobras e escadas
Climb ladders, dodge snakes|Grimpe et évite les serpents|Sube y esquiva las serpientes|Sobe e foge das cobras
Snap a problem|Photographier un problème|Fotografiar un problema|Fotografar um problema
Type a problem|Écrire un problème|Escribir un problema|Escrever um problema
Whiteboard|Tableau|Pizarra|Quadro
Tools|Outils|Herramientas|Ferramentas
Break time: games|Pause : jeux|Descanso: juegos|Pausa: jogos
Settings|Réglages|Ajustes|Definições
Profile|Profil|Perfil|Perfil
Curricula|Programmes|Temarios|Programas
Exams|Examens|Exámenes|Exames
Practice|Exercices|Práctica|Exercícios
Formulas|Formules|Fórmulas|Fórmulas
Parent report|Rapport parent|Informe para padres|Relatório para os pais
Mistakes bank|Mes erreurs|Mis errores|Os meus erros
Study plan|Plan de révision|Plan de estudio|Plano de estudo
Duel|Duel|Duelo|Duelo
My progress|Mes progrès|Mi progreso|O meu progresso
Showing the first 40. Type a more exact word.|Les 40 premiers résultats. Écris un mot plus précis.|Se muestran los 40 primeros. Escribe una palabra más exacta.|São mostrados os 40 primeiros. Escreve uma palavra mais exata.
You can also type a problem such as 2x + 3 = 7 to solve it at once.|Tu peux aussi écrire un problème comme 2x + 3 = 7 pour le résoudre tout de suite.|También puedes escribir un problema como 2x + 3 = 7 para resolverlo al momento.|Também podes escrever um problema como 2x + 3 = 7 para o resolver logo.
Pythagoras|Pythagore|Pitágoras|Pitágoras
fractions|fractions|fracciones|frações
calculator|calculatrice|calculadora|calculadora
currency|devises|divisas|moedas
dice|dés|dados|dados
sudoku|sudoku|sudoku|sudoku
Players take turns to put ✖ or ◯ in one of the nine squares.|Chacun place à son tour ✖ ou ◯ dans l’une des neuf cases.|Los jugadores colocan por turnos ✖ o ◯ en una de las nueve casillas.|Os jogadores colocam à vez ✖ ou ◯ numa das nove casas.
Get three of yours in a row, column or diagonal to win.|Aligne trois de tes signes en ligne, en colonne ou en diagonale pour gagner.|Gana quien ponga tres de sus signos en fila, columna o diagonal.|Ganha quem puser três dos seus sinais em linha, coluna ou diagonal.
If the board fills with no winner, it is a draw.|Si la grille est pleine sans gagnant, il y a égalité.|Si el tablero se llena sin ganador, hay empate.|Se o tabuleiro encher sem vencedor, há empate.
Tap a square to play; tap the board after a round to start again.|Touche une case pour jouer ; après la manche, touche le plateau pour recommencer.|Toca una casilla para jugar; al acabar la ronda, toca el tablero para empezar otra.|Toca numa casa para jogar; no fim da ronda, toca no tabuleiro para recomeçar.
Tap a column to drop your disc; it falls to the lowest empty slot.|Touche une colonne pour lâcher ton jeton : il tombe dans la case libre la plus basse.|Toca una columna para soltar tu ficha; cae en el hueco libre más bajo.|Toca numa coluna para largares a tua ficha; ela cai na casa livre mais baixa.
Connect four of yours in a row: across, up or diagonally.|Aligne quatre de tes jetons : à l’horizontale, à la verticale ou en diagonale.|Une cuatro de tus fichas seguidas: en horizontal, vertical o diagonal.|Junta quatro das tuas fichas seguidas: na horizontal, vertical ou diagonal.
Block your rival before they make four.|Bloque l’adversaire avant qu’il en aligne quatre.|Bloquea a tu rival antes de que una cuatro.|Bloqueia o adversário antes de ele juntar quatro.
Tap your piece, then the green circle, to move diagonally forward.|Touche ton pion, puis le cercle vert, pour avancer en diagonale.|Toca tu ficha y luego el círculo verde para avanzar en diagonal.|Toca na tua peça e depois no círculo verde para avançar na diagonal.
Jump over a rival piece into an empty square to capture it. Capturing is compulsory.|Saute par-dessus un pion adverse vers une case vide pour le prendre. La prise est obligatoire.|Salta sobre una ficha rival a una casilla vacía para capturarla. Capturar es obligatorio.|Salta por cima de uma peça adversária para uma casa vazia para a capturar. A captura é obrigatória.
You can capture several pieces in a chain of jumps.|Tu peux prendre plusieurs pions en enchaînant les sauts.|Puedes capturar varias fichas con saltos seguidos.|Podes capturar várias peças com saltos seguidos.
Reaching the far row makes a king that moves both ways. Take or block all rival pieces to win.|Un pion arrivé au bout devient dame et se déplace dans les deux sens. Prends ou bloque tous les pions adverses pour gagner.|Al llegar al final, la ficha se convierte en dama y se mueve en ambos sentidos. Captura o bloquea todas las fichas rivales para ganar.|Ao chegar ao fim, a peça torna-se dama e move-se nos dois sentidos. Captura ou bloqueia todas as peças adversárias para ganhar.
A times question appears with four answers: pick the right one fast.|Une multiplication apparaît avec quatre réponses : choisis vite la bonne.|Aparece una multiplicación con cuatro respuestas: elige rápido la correcta.|Aparece uma multiplicação com quatro respostas: escolhe depressa a certa.
Solo: answer as many as you can in 60 seconds.|Seul : réponds au plus de questions possible en 60 secondes.|Solo: responde todas las que puedas en 60 segundos.|Sozinho: responde ao máximo que conseguires em 60 segundos.
vs computer or two players: the first to 10 right answers wins. Two players hold opposite ends of the phone.|Contre l’ordinateur ou à deux : le premier à 10 bonnes réponses gagne. À deux, chacun tient un bout du téléphone.|Contra el ordenador o dos jugadores: gana quien llegue antes a 10 aciertos. Con dos jugadores, cada uno sujeta un extremo del móvil.|Contra o computador ou dois jogadores: ganha quem chegar primeiro a 10 respostas certas. Com dois jogadores, cada um segura uma ponta do telemóvel.
Reach the target number using the numbers given.|Atteins le nombre cible avec les nombres donnés.|Llega al número objetivo con los números dados.|Chega ao número alvo com os números dados.
Pick a number, an operation (+ − × ÷), then another number: their result replaces them.|Choisis un nombre, une opération (+ − × ÷), puis un autre nombre : le résultat les remplace.|Elige un número, una operación (+ − × ÷) y otro número: el resultado los sustituye.|Escolhe um número, uma operação (+ − × ÷) e outro número: o resultado substitui-os.
Repeat until you hit the target. You can undo or see one solution.|Continue jusqu’à la cible. Tu peux annuler ou voir une solution.|Repite hasta llegar al objetivo. Puedes deshacer o ver una solución.|Repete até chegares ao alvo. Podes anular ou ver uma solução.
Cards are face down: half show sums, half show their answers.|Les cartes sont cachées : la moitié montre des calculs, l’autre leurs résultats.|Las cartas están boca abajo: la mitad son cálculos y la otra mitad, sus resultados.|As cartas estão viradas: metade são cálculos e a outra metade os resultados.
Turn two cards each go. A sum and its answer stay up and you play again.|Retourne deux cartes à chaque tour. Si le calcul et le résultat vont ensemble, elles restent visibles et tu rejoues.|Da la vuelta a dos cartas en cada turno. Si el cálculo y el resultado coinciden, se quedan a la vista y juegas otra vez.|Vira duas cartas em cada vez. Se o cálculo e o resultado combinarem, ficam à vista e jogas de novo.
Whoever collects the most pairs wins.|Celui qui réunit le plus de paires gagne.|Gana quien reúna más parejas.|Ganha quem juntar mais pares.
Fill the grid with the digits 1 to 9.|Remplis la grille avec les chiffres de 1 à 9.|Completa la cuadrícula con las cifras del 1 al 9.|Preenche a grelha com os algarismos de 1 a 9.
No digit may repeat in a row, a column or a 3×3 box.|Aucun chiffre ne se répète dans une ligne, une colonne ou un carré 3×3.|Ninguna cifra se repite en una fila, una columna o un cuadro de 3×3.|Nenhum algarismo se repete numa linha, numa coluna ou num quadrado 3×3.
Tap a cell, then a digit below. Wrong digits turn red; 💡 gives a hint.|Touche une case, puis un chiffre en bas. Les erreurs s’affichent en rouge ; 💡 donne un indice.|Toca una casilla y luego una cifra de abajo. Los errores salen en rojo; 💡 da una pista.|Toca numa casa e depois num algarismo em baixo. Os erros ficam a vermelho; 💡 dá uma dica.
Swipe left, right, up or down to move every tile.|Glisse à gauche, à droite, en haut ou en bas pour déplacer toutes les tuiles.|Desliza a izquierda, derecha, arriba o abajo para mover todas las fichas.|Desliza para a esquerda, direita, cima ou baixo para mover todas as peças.
Two equal tiles that meet merge into their sum.|Deux tuiles égales qui se touchent fusionnent en leur somme.|Dos fichas iguales que se juntan se unen en su suma.|Duas peças iguais que se tocam juntam-se na sua soma.
Try to reach 2048 before the board fills up.|Essaie d’atteindre 2048 avant que la grille soit pleine.|Intenta llegar a 2048 antes de que se llene el tablero.|Tenta chegar a 2048 antes de o tabuleiro ficar cheio.
Tap one of your pieces: it lifts and shows where it can go. Then tap a glowing square.|Touche une de tes pièces : elle se soulève et montre où elle peut aller. Touche ensuite une case lumineuse.|Toca una de tus piezas: se levanta y muestra adónde puede ir. Luego toca una casilla iluminada.|Toca numa das tuas peças: ela levanta-se e mostra para onde pode ir. Depois toca numa casa iluminada.
King: one square any way. Queen: any distance in any direction. Rook: straight. Bishop (the elephant): diagonal. Knight (the horse): an L shape, jumping over pieces. Pawn: one step forward (two on its first move), captures diagonally.|Roi : une case dans tous les sens. Dame : toute distance, dans toutes les directions. Tour : en ligne droite. Fou : en diagonale. Cavalier : en L, en sautant par-dessus les pièces. Pion : une case en avant (deux au premier coup), prise en diagonale.|Rey: una casilla en cualquier dirección. Dama: cualquier distancia en todas las direcciones. Torre: en línea recta. Alfil: en diagonal. Caballo: en forma de L, saltando sobre las piezas. Peón: una casilla adelante (dos en su primer movimiento); captura en diagonal.|Rei: uma casa em qualquer direção. Dama: qualquer distância em todas as direções. Torre: em linha reta. Bispo: na diagonal. Cavalo: em L, saltando por cima das peças. Peão: uma casa em frente (duas no primeiro lance); captura na diagonal.
Castling, en passant and pawn promotion on the last rank all work as in the official rules.|Le roque, la prise en passant et la promotion du pion suivent les règles officielles.|El enroque, la captura al paso y la coronación del peón siguen las reglas oficiales.|O roque, a captura en passant e a promoção do peão seguem as regras oficiais.
Check: your king is attacked, protect it. Checkmate: no escape, the game ends. Draw: no legal move while safe, or the same position three times.|Échec : ton roi est attaqué, protège-le. Échec et mat : aucune issue, la partie est finie. Nulle : aucun coup légal alors que le roi n’est pas en échec, ou la même position trois fois.|Jaque: tu rey está atacado, protégelo. Jaque mate: no hay salida y la partida termina. Tablas: ningún movimiento legal sin estar en jaque, o la misma posición tres veces.|Xeque: o teu rei está atacado, protege-o. Xeque-mate: não há saída e o jogo acaba. Empate: nenhum lance legal sem estar em xeque, ou a mesma posição três vezes.
Undo takes back your last move; Hint suggests a good one. Tilt the phone or drag to see the pieces from another angle.|Annuler reprend ton dernier coup ; Indice en propose un bon. Incline le téléphone ou fais glisser pour voir les pièces sous un autre angle.|Deshacer anula tu última jugada; Pista sugiere una buena. Inclina el móvil o arrastra para ver las piezas desde otro ángulo.|Anular desfaz a última jogada; Dica sugere uma boa. Inclina o telemóvel ou arrasta para ver as peças de outro ângulo.
Each player has four pieces at home. Tap “Roll the die” or the die itself.|Chaque joueur a quatre pions à la maison. Touche « Lancer le dé » ou le dé lui-même.|Cada jugador tiene cuatro fichas en casa. Toca «Lanzar el dado» o el propio dado.|Cada jogador tem quatro peças em casa. Toca em «Lançar o dado» ou no próprio dado.
A piece leaves home only on a 6, and every 6 gives another roll.|Un pion ne sort qu’avec un 6, et chaque 6 donne un lancer de plus.|Una ficha solo sale de casa con un 6, y cada 6 da otro lanzamiento.|Uma peça só sai de casa com um 6, e cada 6 dá mais um lançamento.
Tap a glowing piece to move it. Land on a rival piece to send it home, except on star and start squares, which are safe.|Touche un pion lumineux pour le déplacer. Tombe sur un pion adverse pour le renvoyer à la maison, sauf sur les cases étoile et de départ, qui sont protégées.|Toca una ficha iluminada para moverla. Si caes sobre una ficha rival, vuelve a casa, salvo en las casillas de estrella y de salida, que son seguras.|Toca numa peça iluminada para a mover. Se caíres sobre uma peça adversária, ela volta a casa, exceto nas casas de estrela e de partida, que são seguras.
Bring all four pieces to the triangle in the centre with an exact roll to win.|Amène tes quatre pions au triangle central avec le nombre exact pour gagner.|Lleva las cuatro fichas al triángulo central con el número exacto para ganar.|Leva as quatro peças ao triângulo central com o número exato para ganhares.
Players take turns to roll; your piece moves forward by the number rolled.|Chacun lance le dé à son tour ; ton pion avance du nombre obtenu.|Cada jugador lanza en su turno; tu ficha avanza el número que salga.|Cada jogador lança na sua vez; a tua peça avança o número obtido.
Land at the foot of a ladder to climb it; land on a snake’s head to slide down to its tail.|Au pied d’une échelle, tu montes ; sur la tête d’un serpent, tu glisses jusqu’à sa queue.|Al pie de una escalera, subes; en la cabeza de una serpiente, bajas hasta su cola.|Ao pé de uma escada, sobes; na cabeça de uma cobra, desces até à cauda.
The first to reach square 100 with an exact roll wins; if the roll is too big, you stay where you are.|Le premier à atteindre exactement la case 100 gagne ; si le nombre est trop grand, tu restes sur place.|Gana quien llegue primero a la casilla 100 con el número exacto; si el número es mayor, te quedas donde estás.|Ganha quem chegar primeiro à casa 100 com o número exato; se o número for maior, ficas onde estás.`;
  const LX = { fr: 1, es: 2, pt: 3 };
  // sentences with a number inside
  const RX = [[/^No results for “(.*)”\. Try another word or part of it\.$/, ['', 'Aucun résultat pour « $1 ». Essaie un autre mot ou une partie du mot.', 'No hay resultados para «$1». Prueba otra palabra o una parte de ella.', 'Sem resultados para «$1». Tenta outra palavra ou parte dela.']],
    [/^Left for today: (\d+) min$/, ['', 'Temps restant aujourd’hui : $1 min', 'Te quedan hoy: $1 min', 'Tempo restante hoje: $1 min']],
    [/^You need a 6 to leave home\. (\d+) more (?:try|tries)$/, ['', 'Il faut un 6 pour sortir. Essais restants : $1', 'Necesitas un 6 para salir. Intentos restantes: $1', 'Precisas de um 6 para sair. Tentativas restantes: $1']]];
  let M = null;
  window.MWX = en => {
    const i = LX[window.App && App.lang]; if (!i) return window.EnVar ? EnVar.fix(en) : en;
    if (!M) { M = {}; D.slice(1).split('\n').forEach(l => { const a = l.split('|'); M[a[0]] = a; }); }
    const a = M[en]; if (a) return a[i] || en;
    for (const [r, t] of RX) if (r.test(en)) return en.replace(r, t[i]);
    return en;
  };
})();
