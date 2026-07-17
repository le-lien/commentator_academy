const fs = require("fs");
const path = require("path");

const outDir = __dirname;
const flagsDir = path.join(outDir, "..", "flags");
const flagFiles = {
  Argentina: "Argentina.png",
  Belgium: "Belgium.png",
  Brazil: "Brazil.png",
  "Cabo Verde": "CaboVerde.png",
  Canada: "Canada.png",
  Colombia: "Colombia.png",
  Egypt: "Egypt.png",
  England: "England.png",
  France: "France.png",
  Mexico: "Mexico.png",
  Morocco: "Morocco.png",
  Norway: "Norway.png",
  Paraguay: "Paraguay.png",
  Portugal: "Portugal.png",
  Spain: "Spain.png",
  Switzerland: "Switzerland.png",
  USA: "USA.png",
};

const flagColors = {
  Argentina: ["#74acdf", "#fff", "#74acdf"],
  Belgium: ["#111", "#ffd90c", "#ef3340"],
  Brazil: ["#229e45", "#f7d116", "#1f4aa8"],
  "Cabo Verde": ["#003893", "#ffffff", "#cf2027"],
  Canada: ["#d52b1e", "#fff", "#d52b1e"],
  Egypt: ["#ce1126", "#fff", "#000"],
  England: ["#fff", "#fff", "#fff"],
  France: ["#0055a4", "#fff", "#ef4135"],
  Mexico: ["#006847", "#fff", "#ce1126"],
  Morocco: ["#c1272d", "#c1272d", "#c1272d"],
  Norway: ["#ba0c2f", "#fff", "#00205b"],
  Paraguay: ["#d52b1e", "#fff", "#0038a8"],
  Portugal: ["#167a3a", "#d71920", "#d71920"],
  Spain: ["#c60b1e", "#ffc400", "#c60b1e"],
  Colombia: ["#fcd116", "#003893", "#ce1126"],
  Switzerland: ["#d52b1e", "#d52b1e", "#d52b1e"],
  USA: ["#b22234", "#fff", "#3c3b6e"],
};

function flag(team) {
  const imageFile = flagFiles[team];
  if (imageFile && fs.existsSync(path.join(flagsDir, imageFile))) {
    return `<img class="flag" src="../flags/${imageFile}" alt="${team} flag">`;
  }
  if (team === "Brazil") {
    return `<svg class="flag" viewBox="0 0 30 20" aria-label="Brazil flag"><rect width="30" height="20" fill="#229e45"></rect><path d="M15 3 L27 10 L15 17 L3 10 Z" fill="#f7d116"></path><circle cx="15" cy="10" r="4.2" fill="#1f4aa8" stroke="#222" stroke-width=".3"></circle></svg>`;
  }
  if (team === "Norway") {
    return `<svg class="flag" viewBox="0 0 30 20" aria-label="Norway flag"><rect width="30" height="20" fill="#ba0c2f"></rect><rect x="8" width="5" height="20" fill="#fff"></rect><rect y="7.5" width="30" height="5" fill="#fff"></rect><rect x="9.2" width="2.6" height="20" fill="#00205b"></rect><rect y="8.7" width="30" height="2.6" fill="#00205b"></rect></svg>`;
  }
  if (team === "England") {
    return `<svg class="flag" viewBox="0 0 30 20" aria-label="England flag"><rect width="30" height="20" fill="#fff"></rect><rect x="12" width="6" height="20" fill="#c8102e"></rect><rect y="7" width="30" height="6" fill="#c8102e"></rect></svg>`;
  }
  if (team === "USA") {
    let stripes = "";
    for (let i = 0; i < 13; i++) stripes += `<rect y="${i * 20 / 13}" width="30" height="${20 / 13}" fill="${i % 2 ? "#fff" : "#b22234"}"></rect>`;
    return `<svg class="flag" viewBox="0 0 30 20" aria-label="USA flag">${stripes}<rect width="12" height="10.8" fill="#3c3b6e"></rect></svg>`;
  }
  if (team === "Morocco") {
    return `<svg class="flag" viewBox="0 0 30 20" aria-label="Morocco flag"><rect width="30" height="20" fill="#c1272d"></rect><path d="M15 5 L16.5 9.1 L20.8 9.1 L17.3 11.7 L18.7 15.8 L15 13.3 L11.3 15.8 L12.7 11.7 L9.2 9.1 L13.5 9.1 Z" fill="none" stroke="#006233" stroke-width=".8"></path></svg>`;
  }
  if (team === "Colombia") {
    return `<svg class="flag" viewBox="0 0 30 20" aria-label="Colombia flag"><rect width="30" height="10" fill="#fcd116"></rect><rect y="10" width="30" height="5" fill="#003893"></rect><rect y="15" width="30" height="5" fill="#ce1126"></rect></svg>`;
  }
  if (team === "Cabo Verde") {
    return `<svg class="flag" viewBox="0 0 30 20" aria-label="Cabo Verde flag"><rect width="30" height="20" fill="#003893"></rect><rect y="9" width="30" height="4" fill="#fff"></rect><rect y="10" width="30" height="2" fill="#cf2027"></rect><circle cx="9" cy="10" r="4.6" fill="none" stroke="#f7d116" stroke-width="1.2" stroke-dasharray="1.2 1.1"></circle></svg>`;
  }
  if (team === "Switzerland") {
    return `<svg class="flag" viewBox="0 0 30 20" aria-label="Switzerland flag"><rect width="30" height="20" fill="#d52b1e"></rect><rect x="12" y="4" width="6" height="12" fill="#fff"></rect><rect x="8" y="8" width="14" height="4" fill="#fff"></rect></svg>`;
  }
  const c = flagColors[team] || ["#ddd", "#fff", "#ddd"];
  return `<svg class="flag" viewBox="0 0 30 20" aria-label="${team} flag"><rect width="30" height="20" fill="${c[1]}"></rect><rect width="10" height="20" fill="${c[0]}"></rect><rect x="20" width="10" height="20" fill="${c[2]}"></rect></svg>`;
}

const matches = [
  {
    id: "WC2026_Argentina_Egypt",
    teams: ["Argentina", "Egypt"],
    score: "Argentina 3 - 2 Egypt",
    title: "Argentina Complete a Comeback",
    facts: [["Final score", "Argentina 3, Egypt 2"], ["Winner", "Argentina"], ["Key player", "Lionel Messi"], ["Winning goal", "Enzo Fernandez, 90+2'"], ["Big save", "Mostafa Shobeir saved Messi's penalty"]],
    story: [
      "Argentina and Egypt were ready for a dramatic football match. The players warmed up, the fans waited, and then the first half began.",
      "Egypt scored first in the 15th minute. Yasser Ibrahim headed the ball into the bottom right corner after a corner kick. Egypt led 1-0.",
      "Argentina had a great chance to answer with a penalty. Lionel Messi took the shot, but Egypt's goalkeeper, Mostafa Shobeir, made a big save.",
      "In the second half, Egypt scored again on a fast break. Mostafa Zico finished from the centre of the box, and Egypt led 2-0.",
      "Argentina did not give up. Cristian Romero scored with a header in the 79th minute. A few minutes later, Messi scored to make it 2-2.",
      "The match was still not finished. In added time, Lautaro Martinez crossed the ball. Enzo Fernandez headed it into the bottom right corner.",
      "Argentina won 3-2 after an exciting comeback. Egypt played bravely, but Argentina found the winning goal at the very end."
    ],
    names: [["Lionel Messi", "LY-oh-nel MESS-ee"], ["Enzo Fernandez", "EN-zoh fer-NAN-dez"], ["Lautaro Martinez", "low-TAH-ro mar-TEE-nez"], ["Cristian Romero", "KRIS-tee-an roh-MEH-ro"], ["Julian Alvarez", "HOO-lee-an AL-vah-rez"], ["Mostafa Shobeir", "mos-TAH-fah sho-BEER"], ["Yasser Ibrahim", "YAH-ser ib-rah-HEEM"], ["Mostafa Zico", "mos-TAH-fah ZEE-koh"], ["Mohamed Salah", "mo-HAH-med SAH-lah"], ["Trezeguet", "TREZ-eh-gay"]],
    moments: ["15': Yasser Ibrahim heads Egypt in front.", "21': Shobeir saves Messi's penalty.", "90+2': Enzo Fernandez scores the winner."],
    qs: [["Who won the match?", ["Argentina", "Egypt", "It was a draw"], "a"], ["Who saved Messi's penalty?", ["Mostafa Shobeir", "Matt Freese", "Jordan Pickford"], "a"], ["Who scored the winning goal?", ["Enzo Fernandez", "Mohamed Salah", "Trezeguet"], "a"], ["The final score was:", ["Argentina 3, Egypt 2", "Argentina 2, Egypt 3", "Argentina 1, Egypt 1"], "a"]],
    tf: [["Egypt scored first.", true], ["Messi missed a penalty.", true], ["Argentina gave up after going 2-0 down.", false], ["Enzo Fernandez scored in added time.", true], ["Egypt won the match.", false]],
    wordBank: [["penalty", "a special shot after a foul in the penalty area"], ["header", "when a player hits the ball with their head"], ["fast break", "a quick attack after winning the ball"], ["added time", "extra minutes at the end of a half"], ["comeback", "when a team is losing but then wins or draws"], ["cross", "a pass from the side into the box"]],
    practice: ["penalty", "save", "header", "comeback", "goal"],
    speak: [
      "Messi stands over the penalty. He takes a breath, he shoots low... but Mostafa Shobeir dives right and saves it! Egypt are still in front!",
      "Lautaro Martinez sends the cross into the box. Enzo Fernandez rises highest, heads it down, and it is in! Argentina have completed the comeback in added time!"
    ],
    speakTask: "Call the saved penalty or the winning header. Use: penalty, save, cross, header, added time."
  },
  {
    id: "WC2026_Argentina_CaboVerde",
    teams: ["Argentina", "Cabo Verde"],
    score: "Argentina 3 - 2 Cabo Verde",
    title: "Argentina Survive Extra-Time Drama",
    facts: [["Final score", "Argentina 3, Cabo Verde 2"], ["Winner", "Argentina"], ["First goal", "Lionel Messi, 29'"], ["Equalisers", "Deroy Duarte and Sidny Cabral"], ["Winning moment", "Diney Borges own goal, 111'"]],
    story: [
      "Argentina and Cabo Verde played a dramatic match that needed extra time. Argentina had more of the ball, but Cabo Verde defended with courage.",
      "Lionel Messi gave Argentina the lead in the 29th minute. Lisandro Martinez played a through ball, and Messi finished from close range.",
      "Cabo Verde did not give up. In the second half, Deroy Duarte scored from a difficult angle after a pass from Ryan Mendes. The score was 1-1.",
      "Argentina pushed hard near the end of normal time. Messi, Enzo Fernandez, and Leandro Paredes all had shots saved by Cabo Verde's goalkeeper, Vozinha.",
      "In extra time, Lisandro Martinez scored to put Argentina ahead again. But Cabo Verde answered quickly when Sidny Cabral shot into the top right corner.",
      "The match was 2-2, and both teams were tired. Then, in the 111th minute, a corner caused trouble in the box, and Diney Borges scored an own goal.",
      "Cabo Verde still attacked until the end. Emiliano Martinez saved a late header from Borges, and Argentina held on to win 3-2."
    ],
    names: [["Lionel Messi", "LY-oh-nel MESS-ee"], ["Lisandro Martinez", "lee-SAN-dro mar-TEE-nez"], ["Emiliano Martinez", "eh-mee-LYAH-no mar-TEE-nez"], ["Enzo Fernandez", "EN-zoh fer-NAN-dez"], ["Leandro Paredes", "leh-AN-dro pah-REH-des"], ["Alexis Mac Allister", "ah-LEK-sis mak AL-is-ter"], ["Deroy Duarte", "deh-ROY doo-AR-tay"], ["Sidny Cabral", "SID-nee kah-BRAL"], ["Vozinha", "voh-ZEEN-yah"], ["Diney Borges", "DEE-nay BOR-jes"], ["Ryan Mendes", "RY-an MEN-dez"], ["Yannick Semedo", "YAH-nik seh-MEH-doh"], ["Helio Varela", "EH-lee-oh vah-REH-lah"]],
    moments: ["29': Messi gives Argentina the lead.", "103': Sidny Cabral makes it 2-2.", "111': Argentina win it with an own goal."],
    qs: [["Who won the match?", ["Argentina", "Cabo Verde", "It was a draw"], "a"], ["Who scored Argentina's first goal?", ["Lionel Messi", "Vozinha", "Ryan Mendes"], "a"], ["Who made the score 2-2?", ["Sidny Cabral", "Enzo Fernandez", "Leandro Paredes"], "a"], ["The winning goal was:", ["an own goal", "a penalty", "a free kick"], "a"]],
    tf: [["Messi scored in the first half.", true], ["Deroy Duarte scored for Cabo Verde.", true], ["The match ended after 90 minutes.", false], ["Sidny Cabral scored in extra time.", true], ["Cabo Verde won the match.", false]],
    wordBank: [["extra time", "more time played after 90 minutes"], ["through ball", "a pass into space for a teammate"], ["own goal", "when a player scores in their own net"], ["save", "when the goalkeeper stops a shot"], ["corner", "a kick from the corner of the field"], ["hold on", "to keep a lead until the end"]],
    practice: ["extra time", "through ball", "own goal", "save", "corner"],
    speak: [
      "Lisandro Martinez slides the through ball into the box. Messi is there, he opens his body, and Argentina have the lead!",
      "Sidny Cabral cuts in from the left side. He strikes it high toward the far corner, and it flies in! Cabo Verde are level again!",
      "The corner drops into a crowd of players. It takes a touch off Diney Borges, and it is in the net! Argentina lead in extra time!"
    ],
    speakTask: "Call one twist in the match. Use: through ball, extra time, own goal, save, hold on."
  },
  {
    id: "WC2026_Brazil_Norway",
    teams: ["Brazil", "Norway"],
    score: "Brazil 1 - 2 Norway",
    title: "Norway Win a Late Thriller",
    facts: [["Final score", "Brazil 1, Norway 2"], ["Winner", "Norway"], ["Norway goals", "Erling Haaland, 79' and 90'"], ["Brazil goal", "Neymar penalty, 90+10'"], ["Big save", "Orjan Nyland saved Bruno Guimaraes' penalty"]],
    story: [
      "Brazil and Norway were ready for a big football match. The players warmed up, the fans waited, and then the first half began.",
      "Brazil had a huge chance after only 10 minutes. Matheus Cunha was fouled in the penalty area. After a VAR check, Brazil had a penalty.",
      "Bruno Guimaraes stepped up to shoot. He kicked the ball toward the bottom right corner, but Norway's goalkeeper, Orjan Nyland, made a great save.",
      "Both teams kept attacking. Vinicius Junior had a shot saved for Brazil. Erling Haaland and Martin Odegaard had chances for Norway. At half-time, the score was 0-0.",
      "In the second half, Brazil brought on Endrick and Neymar. Norway brought on Oscar Bobb and Andreas Schjelderup. The game became faster and more open.",
      "In the 79th minute, Schjelderup crossed the ball into the box. Haaland jumped and headed the ball into the bottom right corner.",
      "Near 90 minutes, Haaland scored again with a left-footed shot from outside the box. Neymar scored a late penalty for Brazil, but Norway won 2-1."
    ],
    names: [["Bruno Guimaraes", "BROO-no gee-mah-RYES"], ["Matheus Cunha", "mah-TAY-oos KOON-yah"], ["Vinicius Junior", "vee-NEE-see-oos JOON-yur"], ["Erling Haaland", "AIR-ling HAW-land"], ["Martin Odegaard", "MAR-tin OH-duh-gard"], ["Orjan Nyland", "OR-yahn NEE-land"], ["Andreas Schjelderup", "AN-dray-us SHEL-der-up"], ["Schjelderup", "SHEL-der-up"], ["Casemiro", "kah-seh-MEE-roh"], ["Neymar", "NAY-mar"]],
    moments: ["14': Nyland saves Brazil's penalty.", "79': Haaland heads Norway in front.", "90+10': Neymar scores a penalty."],
    qs: [["The match was between:", ["Brazil and Norway", "Brazil and Spain", "Norway and Portugal"], "a"], ["The score at half-time was:", ["0-0", "1-0", "2-2"], "a"], ["Norway's first goal was:", ["a penalty", "a header", "an own goal"], "b"], ["Neymar scored:", ["from a corner", "from a penalty", "from a free kick"], "b"]],
    tf: [["Orjan Nyland saved Brazil's first penalty.", true], ["Brazil led 2-0 after 90 minutes.", false], ["Erling Haaland scored two goals.", true], ["Schjelderup assisted Norway's first goal.", true], ["Neymar scored in added time.", true]],
    wordBank: [["penalty", "a special shot after a foul in the penalty area"], ["VAR", "video help for the referee"], ["save", "when the goalkeeper stops a shot"], ["cross", "a pass from the side into the box"], ["header", "when a player hits the ball with their head"], ["added time", "extra minutes at the end of a half"]],
    practice: ["penalty", "save", "cross", "header", "goal"],
    speak: [
      "Bruno Guimaraes steps up after the VAR check. He shoots toward the corner, but Orjan Nyland gets down quickly and pushes it away!",
      "Schjelderup curls the cross into the danger area. Haaland attacks it, powers the header at goal, and Norway lead in the 79th minute!"
    ],
    speakTask: "Make your voice rise on the save, then again on Haaland's header. Use: VAR, cross, header, penalty, goal."
  },
  {
    id: "WC2026_Canada_Morocco",
    teams: ["Canada", "Morocco"],
    score: "Canada 0 - 3 Morocco",
    title: "Morocco Finish Strong",
    facts: [["Final score", "Canada 0, Morocco 3"], ["Winner", "Morocco"], ["First goal", "Azzedine Ounahi, 50'"], ["Late goals", "Ounahi 82', Rahimi 90+8'"], ["Goalkeeper", "Yassine Bounou made important saves"]],
    story: [
      "Canada and Morocco began with energy. Canada attacked early and forced Yassine Bounou to make saves, but Morocco defended well.",
      "The first half was full of free kicks, corners, and tough challenges. Both teams tried to find space, but the score stayed 0-0 at half-time.",
      "Morocco started the second half strongly. In the 50th minute, Achraf Hakimi helped set up Azzedine Ounahi, who shot from outside the box and scored.",
      "Canada tried to answer. Jonathan David, Tajon Buchanan, and Jayden Nelson all looked for chances, but Morocco stayed calm.",
      "In the 82nd minute, Morocco scored again on a fast break. Brahim Diaz passed to Ounahi, and Ounahi finished into the top right corner.",
      "Rahimi almost scored with a header that hit the bar. Then, in added time, Brahim Diaz helped him score Morocco's third goal.",
      "Morocco won 3-0. Canada worked hard, but Morocco were sharp on fast breaks and finished their chances."
    ],
    names: [["Azzedine Ounahi", "ah-zeh-DEEN oo-NAH-hee"], ["Soufiane Rahimi", "soo-FYAN rah-HEE-mee"], ["Brahim Diaz", "brah-HEEM DEE-az"], ["Achraf Hakimi", "ASH-raf hah-KEE-mee"], ["Yassine Bounou", "yah-SEEN boo-NOO"], ["Jonathan David", "JON-ah-than DAY-vid"], ["Tajon Buchanan", "TAY-john BYOO-kan-an"], ["Stephen Eustaquio", "STEE-ven yoo-STAH-kee-oh"], ["Jacob Shaffelburg", "JAY-kub SHAFF-el-burg"], ["Cyle Larin", "KYLE LAIR-in"]],
    moments: ["50': Ounahi scores from outside the box.", "82': Ounahi scores again on a fast break.", "90+8': Rahimi makes it 3-0."],
    qs: [["Who won the match?", ["Morocco", "Canada", "No one"], "a"], ["Who scored Morocco's first goal?", ["Azzedine Ounahi", "Jonathan David", "Cyle Larin"], "a"], ["Morocco's second goal came from:", ["a fast break", "a throw-in", "a penalty"], "a"], ["The final score was:", ["Canada 0, Morocco 3", "Canada 3, Morocco 0", "Canada 1, Morocco 1"], "a"]],
    tf: [["The score was 0-0 at half-time.", true], ["Canada scored first.", false], ["Ounahi scored two goals.", true], ["Rahimi scored in added time.", true], ["Bounou played for Canada.", false]],
    wordBank: [["fast break", "a quick attack after winning the ball"], ["save", "when the goalkeeper stops a shot"], ["corner", "a kick from the corner of the field"], ["set piece", "a planned play after a free kick or corner"], ["added time", "extra minutes at the end of a half"], ["bar", "the top part of the goal"]],
    practice: ["save", "corner", "fast break", "goal", "added time"],
    speak: [
      "Hakimi finds a pocket of space and rolls the ball to Azzedine Ounahi. Ounahi looks up, strikes from distance, and Morocco have the first goal!",
      "Canada lose the ball high up the pitch. Brahim Diaz breaks forward, slips it to Ounahi, and he finishes calmly into the top corner!"
    ],
    speakTask: "Describe one fast break with speed and excitement. Use: fast break, space, finish, top corner."
  },
  {
    id: "WC2026_Mexico_England",
    teams: ["Mexico", "England"],
    score: "Mexico 2 - 3 England",
    title: "England Hold On",
    facts: [["Final score", "Mexico 2, England 3"], ["Winner", "England"], ["England goals", "Bellingham 36', 38'; Kane 60'"], ["Mexico goals", "Quinones 42'; Raul Jimenez 69'"], ["Key moment", "England played with 10 players after a red card"]],
    story: [
      "Mexico and England played a match full of drama. Mexico started with energy, and Raul Jimenez had early headers saved by Jordan Pickford.",
      "England then scored twice quickly. Jude Bellingham headed in a cross from Bukayo Saka in the 36th minute. Two minutes later, Bellingham scored again.",
      "Mexico answered before half-time. Julian Quinones scored from the centre of the box after a set piece, and the score was 2-1 to England.",
      "Early in the second half, England had a problem. Jarell Quansah was shown a red card after a VAR check, so England had to play with 10 players.",
      "Even with 10 players, England won a penalty. Harry Kane scored in the 60th minute to make it 3-1.",
      "Mexico did not stop. Brian Gutierrez won a penalty, and Raul Jimenez scored it in the 69th minute. The score was 3-2.",
      "Mexico pushed hard in added time with corners and shots, but England defended the lead and won 3-2."
    ],
    names: [["Jude Bellingham", "JOOD BEL-ing-um"], ["Harry Kane", "HAIR-ee KAYN"], ["Raul Jimenez", "rah-OOL hee-MEH-nez"], ["Julian Quinones", "HOO-lee-an kee-NYOH-nes"], ["Jordan Pickford", "JOR-dan PIK-ford"], ["Bukayo Saka", "boo-KY-oh SAH-kah"], ["Brian Gutierrez", "BRY-an goo-tee-EH-rez"], ["Jarell Quansah", "jah-REL KWAN-sah"], ["Alvaro Fidalgo", "AL-vah-ro fee-DAL-go"], ["Edson Alvarez", "ED-son AL-vah-rez"]],
    moments: ["36': Bellingham heads England in front.", "54': England receive a red card.", "69': Raul Jimenez scores a penalty."],
    qs: [["Who won the match?", ["England", "Mexico", "It was a draw"], "a"], ["Who scored two goals for England?", ["Jude Bellingham", "Harry Kane", "Jordan Pickford"], "a"], ["England had to play with:", ["10 players", "12 players", "no goalkeeper"], "a"], ["Mexico's second goal was:", ["a penalty", "a header", "an own goal"], "a"]],
    tf: [["Bellingham scored twice.", true], ["Mexico stopped attacking after half-time.", false], ["Kane scored a penalty.", true], ["England won 3-2.", true], ["Pickford scored a goal.", false]],
    wordBank: [["red card", "a card that sends a player off"], ["penalty", "a special shot after a foul in the penalty area"], ["set piece", "a planned play after a free kick or corner"], ["header", "when a player hits the ball with their head"], ["added time", "extra minutes at the end of a half"], ["defend", "to stop the other team from scoring"]],
    practice: ["header", "penalty", "red card", "save", "goal"],
    speak: [
      "Saka swings the cross in from the right. Jude Bellingham times his run, meets it with his head, and England strike first!",
      "The referee checks the screen. The card is out, it is red for Jarell Quansah! England must protect their lead with ten players."
    ],
    speakTask: "Choose the goal or the red-card moment. Use: cross, header, referee, red card, defend."
  },
  {
    id: "WC2026_Paraguay_France",
    teams: ["Paraguay", "France"],
    score: "Paraguay 0 - 1 France",
    title: "France Win From the Spot",
    facts: [["Final score", "Paraguay 0, France 1"], ["Winner", "France"], ["Goal scorer", "Kylian Mbappe"], ["Goal type", "Penalty, 70'"], ["Big saves", "Orlando Gill saved late shots from Mbappe"]],
    story: [
      "Paraguay and France played a close match. France had more corners in the first half, but Paraguay defended with energy.",
      "Kylian Mbappe, Ousmane Dembele, and Manu Kone all looked for chances. Paraguay also had shots from distance, but the first half ended 0-0.",
      "In the second half, France kept pushing. Paraguay's goalkeeper, Orlando Gill, made an important save from Kone.",
      "The key moment came in the 65th minute. Desire Doue was fouled in the penalty area. After a VAR check, France were given a penalty.",
      "Mbappe stepped up in the 70th minute. He shot with his right foot into the bottom right corner, and France led 1-0.",
      "Paraguay tried to answer. Mauricio came close from outside the box, and Paraguay won a late corner.",
      "France also had late chances, but Gill saved two shots from Mbappe. France held on and won 1-0."
    ],
    names: [["Kylian Mbappe", "KEE-lee-an em-BAH-pay"], ["Orlando Gill", "or-LAN-doh GILL"], ["Desire Doue", "deh-zee-RAY doo-AY"], ["Ousmane Dembele", "oos-MAHN dem-BEH-lay"], ["Manu Kone", "MAH-noo koh-NAY"], ["Michael Olise", "MY-kel oh-LEE-say"], ["Miguel Almiron", "mee-GEL al-mee-RON"], ["Matias Galarza", "mah-TEE-as gah-LAR-zah"], ["Junior Alonso", "JOON-yur ah-LON-so"], ["Mauricio", "mow-REE-see-oh"]],
    moments: ["54': Gill saves Kone's shot.", "70': Mbappe scores a penalty.", "90+6': Gill saves twice from Mbappe."],
    qs: [["Who won the match?", ["France", "Paraguay", "It was a draw"], "a"], ["The only goal was:", ["a penalty", "a header", "a free kick"], "a"], ["Who scored for France?", ["Kylian Mbappe", "Orlando Gill", "Mauricio"], "a"], ["The final score was:", ["Paraguay 0, France 1", "Paraguay 1, France 0", "Paraguay 2, France 2"], "a"]],
    tf: [["The first half ended 0-0.", true], ["Mbappe scored from a penalty.", true], ["Paraguay scored in added time.", false], ["Orlando Gill made late saves.", true], ["France won by three goals.", false]],
    wordBank: [["penalty", "a special shot after a foul in the penalty area"], ["VAR", "video help for the referee"], ["save", "when the goalkeeper stops a shot"], ["corner", "a kick from the corner of the field"], ["foul", "when a player breaks a rule"], ["hold on", "to keep a lead until the end"]],
    practice: ["penalty", "save", "corner", "foul", "goal"],
    speak: [
      "Desire Doue goes down in the box, and the referee points to the spot after the VAR check. Mbappe waits, runs up, and scores for France!",
      "Paraguay push everyone forward for the late corner. The ball drops in the area, but France clear it away and hold on!"
    ],
    speakTask: "Build tension before the penalty or the late corner. Use: VAR, penalty, corner, clear, hold on."
  },
  {
    id: "WC2026_France_Morocco",
    teams: ["France", "Morocco"],
    score: "France 2 - 0 Morocco",
    title: "France Find Two Second-Half Goals",
    facts: [["Final score", "France 2, Morocco 0"], ["Winner", "France"], ["First goal", "Kylian Mbappe, 60'"], ["Second goal", "Ousmane Dembele, 66'"], ["Big save", "Yassine Bounou saved Mbappe's penalty"]],
    story: [
      "France and Morocco played a careful first half. France attacked early, and Dayot Upamecano had a header saved by Yassine Bounou.",
      "Kylian Mbappe also looked dangerous. In the 25th minute, he won a penalty after a foul by Noussair Mazraoui.",
      "Mbappe took the penalty, but Bounou dived to his right and saved it. Morocco stayed level, and the first half ended 0-0.",
      "France kept pushing after half-time. Desire Doue and Michael Olise tested the Morocco defence, while Achraf Hakimi and Azzedine Ounahi tried to answer for Morocco.",
      "In the 60th minute, France finally scored. Doue passed to Mbappe on the left side of the box. Mbappe shot into the top right corner.",
      "Six minutes later, France scored again. Mbappe helped Ousmane Dembele, and Dembele struck from outside the box into the bottom right corner.",
      "Morocco did not stop working. Bounou made more saves, Ounahi had a shot saved by Mike Maignan, and Hakimi sent in dangerous crosses. France stayed calm and won 2-0."
    ],
    names: [["Kylian Mbappe", "KEE-lee-an em-BAH-pay"], ["Ousmane Dembele", "oos-MAHN dem-BEH-lay"], ["Yassine Bounou", "yah-SEEN boo-NOO"], ["Desire Doue", "deh-zee-RAY doo-AY"], ["Michael Olise", "MY-kel oh-LEE-say"], ["Dayot Upamecano", "dah-YOH oo-pah-meh-KAH-noh"], ["Achraf Hakimi", "ASH-raf hah-KEE-mee"], ["Azzedine Ounahi", "ah-zeh-DEEN oo-NAH-hee"], ["Noussair Mazraoui", "noo-SAIR maz-ROW-ee"], ["Mike Maignan", "mike my-NYAHN"], ["Jean-Philippe Mateta", "zhahn-fee-LEEP mah-TEH-tah"], ["Sofyan Amrabat", "SOF-yahn AM-rah-baht"], ["Issa Diop", "EE-sah dee-OP"]],
    moments: ["28': Bounou saves Mbappe's penalty.", "60': Mbappe scores into the top right corner.", "66': Dembele scores from outside the box."],
    qs: [["Who won the match?", ["France", "Morocco", "It was a draw"], "a"], ["Who saved Mbappe's penalty?", ["Yassine Bounou", "Mike Maignan", "Achraf Hakimi"], "a"], ["France's second goal was scored by:", ["Ousmane Dembele", "Azzedine Ounahi", "Noussair Mazraoui"], "a"], ["The final score was:", ["France 2, Morocco 0", "France 0, Morocco 2", "France 1, Morocco 1"], "a"]],
    tf: [["The first half ended 0-0.", true], ["Bounou saved a penalty from Mbappe.", true], ["Morocco scored first.", false], ["Dembele scored from outside the box.", true], ["Issa Diop was shown a yellow card.", true]],
    wordBank: [["penalty", "a special shot after a foul in the penalty area"], ["save", "when the goalkeeper stops a shot"], ["top corner", "the high corner of the goal"], ["fast break", "a quick attack after winning the ball"], ["yellow card", "a warning from the referee"], ["cross", "a pass from the side into the box"]],
    practice: ["penalty", "save", "top corner", "yellow card", "goal"],
    speak: [
      "Mbappe steps up for the penalty. He shoots low to the right, but Yassine Bounou reads it and makes a brilliant save for Morocco!",
      "Desire Doue slips the ball to Mbappe on the left. Mbappe opens his body, shoots high, and France have the breakthrough!",
      "Mbappe finds Dembele outside the box. Dembele strikes it first time, low and hard, and the ball skids into the bottom corner!"
    ],
    speakTask: "Call one save and one goal with real match energy. Use: penalty, save, breakthrough, outside the box, bottom corner."
  },
  {
    id: "WC2026_France_Spain",
    teams: ["France", "Spain"],
    score: "France 0 - 2 Spain",
    title: "Spain Stay Sharp Against France",
    facts: [["Final score", "France 0, Spain 2"], ["Winner", "Spain"], ["First goal", "Mikel Oyarzabal penalty, 22'"], ["Second goal", "Pedro Porro, 58'"], ["Yellow cards", "Adrien Rabiot, Marc Cucurella, Kylian Mbappe"]],
    story: [
      "France and Spain began a fast, tense match. Both teams wanted the ball, and both teams looked for space near the penalty area.",
      "Spain had the first big moment in the 20th minute. Lamine Yamal was fouled by Lucas Digne, and Spain were given a penalty.",
      "Mikel Oyarzabal took the penalty in the 22nd minute. He shot with his left foot into the top right corner, and Spain led 1-0.",
      "France tried to answer. Ousmane Dembele, Michael Olise, and Bradley Barcola attacked, but Spain defended calmly.",
      "In the second half, Spain scored again. Dani Olmo passed to Pedro Porro in the centre of the box, and Porro shot into the bottom right corner.",
      "France pushed hard after the second goal. Desire Doue and Kylian Mbappe had chances, but Unai Simon made important saves.",
      "Near the end, Mbappe was shown a yellow card after a foul. Spain stayed organised and won 2-0."
    ],
    names: [["Mikel Oyarzabal", "MEE-kel oy-ar-ZAH-bal"], ["Pedro Porro", "PEH-droh POR-roh"], ["Lamine Yamal", "lah-MEEN yah-MAHL"], ["Dani Olmo", "DAH-nee OL-moh"], ["Unai Simon", "OO-nye see-MON"], ["Kylian Mbappe", "KEE-lee-an em-BAH-pay"], ["Ousmane Dembele", "oos-MAHN dem-BEH-lay"], ["Desire Doue", "deh-zee-RAY doo-AY"], ["Michael Olise", "MY-kel oh-LEE-say"], ["Bradley Barcola", "BRAD-lee bar-KOH-lah"], ["Marc Cucurella", "mark koo-koo-REH-yah"], ["Adrien Rabiot", "AH-dree-en rah-BEE-oh"], ["Lucas Digne", "LOO-kas DEEN-yuh"]],
    moments: ["22': Oyarzabal scores Spain's penalty.", "58': Porro makes it 2-0.", "90+5': Unai Simon saves Dembele's shot."],
    qs: [["Who won the match?", ["Spain", "France", "It was a draw"], "a"], ["Who scored Spain's penalty?", ["Mikel Oyarzabal", "Kylian Mbappe", "Michael Olise"], "a"], ["Who scored Spain's second goal?", ["Pedro Porro", "Unai Simon", "Adrien Rabiot"], "a"], ["The final score was:", ["France 0, Spain 2", "France 2, Spain 0", "France 1, Spain 1"], "a"]],
    tf: [["Spain scored from a penalty.", true], ["Pedro Porro scored in the second half.", true], ["France scored two late goals.", false], ["Unai Simon made saves near the end.", true], ["Mbappe was shown a yellow card.", true]],
    wordBank: [["penalty", "a special shot after a foul in the penalty area"], ["yellow card", "a warning from the referee"], ["save", "when the goalkeeper stops a shot"], ["bottom corner", "the low corner of the goal"], ["organised", "in good shape and ready to defend"], ["added time", "extra minutes at the end of a half"]],
    practice: ["penalty", "save", "yellow card", "bottom corner", "goal"],
    speak: [
      "Lamine Yamal goes down in the box, and the referee points to the spot! Mikel Oyarzabal steps up, shoots left-footed, and Spain lead!",
      "Dani Olmo finds Pedro Porro in the middle. Porro takes his chance, drives it into the bottom corner, and Spain have a second!",
      "Dembele shoots late for France, but Unai Simon is ready. He holds the ball and keeps Spain's clean sheet alive!"
    ],
    speakTask: "Call Spain's second goal like a live broadcast. Use: space, pass, bottom corner, second goal, calm finish."
  },
  {
    id: "WC2026_Argentina_England",
    teams: ["England", "Argentina"],
    score: "England 1 - 2 Argentina",
    title: "Argentina Turn It Around Late",
    facts: [["Final score", "England 1, Argentina 2"], ["Winner", "Argentina"], ["England goal", "Anthony Gordon, 55'"], ["Argentina goals", "Enzo Fernandez 85', Lautaro Martinez 90+2'"], ["Key assist", "Lionel Messi crossed for the winner"]],
    story: [
      "England and Argentina played a close first half. Both teams won free kicks, and both teams tried to create chances, but the score stayed 0-0.",
      "England had chances from set pieces. John Stones headed just wide, and Jude Bellingham helped England win free kicks in dangerous places.",
      "Early in the second half, England scored. Morgan Rogers crossed the ball, and Anthony Gordon finished from very close range.",
      "Argentina did not give up. Lionel Messi, Julian Alvarez, Alexis Mac Allister, and Enzo Fernandez all looked for a way back.",
      "In the 76th minute, Mac Allister hit the post with a header. Argentina were getting closer.",
      "In the 85th minute, Argentina equalised. Enzo Fernandez shot from outside the box into the bottom left corner after a corner.",
      "Then came the biggest moment. In added time, Messi crossed the ball, and Lautaro Martinez headed it into the top left corner. Argentina won 2-1."
    ],
    names: [["Lionel Messi", "LY-oh-nel MESS-ee"], ["Lautaro Martinez", "low-TAH-ro mar-TEE-nez"], ["Enzo Fernandez", "EN-zoh fer-NAN-dez"], ["Alexis Mac Allister", "ah-LEK-sis mak AL-is-ter"], ["Julian Alvarez", "HOO-lee-an AL-vah-rez"], ["Emiliano Martinez", "eh-mee-LYAH-no mar-TEE-nez"], ["Anthony Gordon", "AN-thuh-nee GOR-don"], ["Morgan Rogers", "MOR-gan RODJ-erz"], ["Jude Bellingham", "jood BELL-ing-ham"], ["Jordan Pickford", "JOR-dan PIK-ford"], ["Declan Rice", "DEK-lan RYS"], ["Rodrigo De Paul", "roh-DREE-go deh POWL"], ["Cristian Romero", "KRIS-tee-an roh-MEH-ro"]],
    moments: ["55': Gordon gives England the lead.", "85': Enzo Fernandez equalises.", "90+2': Lautaro Martinez heads in the winner."],
    qs: [["Who won the match?", ["Argentina", "England", "It was a draw"], "a"], ["Who scored England's goal?", ["Anthony Gordon", "Lionel Messi", "Enzo Fernandez"], "a"], ["Who crossed for Argentina's winning goal?", ["Lionel Messi", "Jordan Pickford", "Declan Rice"], "a"], ["The final score was:", ["England 1, Argentina 2", "England 2, Argentina 1", "England 0, Argentina 0"], "a"]],
    tf: [["The first half ended 0-0.", true], ["Anthony Gordon scored for England.", true], ["Argentina scored twice after the 84th minute.", true], ["Lautaro Martinez scored with a header.", true], ["England won the match.", false]],
    wordBank: [["equalise", "to score and make the score level"], ["header", "when a player hits the ball with their head"], ["cross", "a pass from the side into the box"], ["added time", "extra minutes at the end of a half"], ["set piece", "a planned play after a free kick or corner"], ["winner", "the goal that wins the match"]],
    practice: ["equalise", "header", "cross", "added time", "winner"],
    speak: [
      "Morgan Rogers sends the cross into the box. Anthony Gordon arrives at the perfect time, taps it in, and England lead!",
      "Argentina keep pushing from the corner. The ball falls to Enzo Fernandez outside the box, he shoots low, and Argentina are level!",
      "Messi looks up in added time and curls in a cross. Lautaro Martinez rises, heads it toward the top corner, and Argentina have won it late!"
    ],
    speakTask: "Build excitement for the late winner. Use: added time, cross, header, top corner, comeback."
  },
  {
    id: "WC2026_Spain_Portugal",
    teams: ["Portugal", "Spain"],
    score: "Portugal 0 - 1 Spain",
    title: "Spain Score at the Last Moment",
    facts: [["Final score", "Portugal 0, Spain 1"], ["Winner", "Spain"], ["Goal scorer", "Mikel Merino"], ["Assist", "Ferran Torres"], ["Goal time", "Added time, about 91 minutes"]],
    story: [
      "Portugal and Spain were ready for a big football match. The players warmed up, the fans waited, and then the first half began.",
      "Spain started quickly. Mikel Oyarzabal took an early shot, but Portugal's goalkeeper, Diogo Costa, saved it.",
      "Portugal also attacked. Cristiano Ronaldo had a shot in the 12th minute, but Spain's goalkeeper, Unai Simon, was ready.",
      "The first half was busy. Spain won corners. Portugal won free kicks. Both teams tried to find space, but the score stayed 0-0.",
      "In the second half, the game stayed close. Portugal had chances with Ronaldo and Bruno Fernandes. Spain attacked with Lamine Yamal, Dani Olmo, and Alex Baena.",
      "Fresh players came on to help both teams. Spain brought on Ferran Torres and Mikel Merino. It looked like the match might end without a goal.",
      "In added time, Torres played a smart through ball. Merino ran into the box and shot with his left foot. Spain won 1-0."
    ],
    names: [["Mikel Oyarzabal", "MEE-kel oy-ar-ZAH-bal"], ["Diogo Costa", "dee-OH-go KOS-tah"], ["Cristiano Ronaldo", "kris-tee-AH-no roh-NAHL-doh"], ["Unai Simon", "OO-nye see-MON"], ["Lamine Yamal", "lah-MEEN yah-MAHL"], ["Alex Baena", "AH-leks BYE-nah"], ["Dani Olmo", "DAH-nee OL-moh"], ["Bruno Fernandes", "BROO-no fer-NAN-desh"], ["Ferran Torres", "feh-RAN TOR-es"], ["Mikel Merino", "MEE-kel meh-REE-no"]],
    moments: ["12': Ronaldo shoots. Unai Simon saves.", "31': Spain attack from a corner.", "91': Merino scores the winner."],
    qs: [["The match was between:", ["Portugal and Spain", "Spain and France", "Portugal and Brazil"], "a"], ["The score at half-time was:", ["1-0", "0-0", "2-1"], "b"], ["Spain scored:", ["early in the first half", "in added time", "after the final whistle"], "b"], ["Mikel Merino scored with:", ["his left foot", "his head", "his right knee"], "a"]],
    tf: [["Diogo Costa was Portugal's goalkeeper.", true], ["Spain scored three goals.", false], ["Ronaldo had a shot saved in the first half.", true], ["Ferran Torres assisted Spain's goal.", true], ["The match ended Portugal 1, Spain 0.", false]],
    wordBank: [["shot", "when a player kicks the ball toward goal"], ["save", "when the goalkeeper stops a shot"], ["corner", "a kick from the corner of the field"], ["free kick", "a kick after a foul"], ["through ball", "a pass into space for a teammate"], ["added time", "extra minutes at the end of a half"]],
    practice: ["shot", "save", "corner", "foul", "goal"],
    speak: [
      "Ronaldo pulls back his right foot and shoots from the edge of the box. Unai Simon sees it all the way and makes the save!",
      "Ferran Torres spots the run and slides a perfect through ball into the box. Mikel Merino arrives, shoots with his left foot, and Spain have won it late!"
    ],
    speakTask: "Call the late winner like a real broadcast moment. Use: through ball, left foot, added time, save."
  },
  {
    id: "WC2026_USA_Belgium",
    teams: ["USA", "Belgium"],
    score: "USA 1 - 4 Belgium",
    title: "Belgium Pull Away",
    facts: [["Final score", "USA 1, Belgium 4"], ["Winner", "Belgium"], ["Belgium goals", "De Ketelaere 9', 33'; Vanaken 57'; Lukaku 90+3'"], ["USA goal", "Malik Tillman free kick, 31'"], ["Late goal", "Romelu Lukaku scored in added time"]],
    story: [
      "Belgium started very fast against the USA. Matt Freese had to make saves in the first minute, and Belgium kept attacking.",
      "In the 9th minute, Charles De Ketelaere scored from very close range. Belgium led 1-0.",
      "The USA answered in the 31st minute. Malik Tillman took a free kick and scored with a right-footed shot into the high centre of the goal.",
      "Belgium came back quickly. De Ketelaere scored again with a header from a Leandro Trossard cross, and Belgium led 2-1 at half-time.",
      "In the second half, Hans Vanaken scored from outside the box to make it 3-1. The USA created chances with Folarin Balogun and Sebastian Berhalter.",
      "Belgium used fresh players, including Jeremy Doku and Romelu Lukaku. They kept control and defended well.",
      "In added time, Lukaku scored Belgium's fourth goal. Belgium won 4-1 after a strong attacking performance."
    ],
    names: [["Charles De Ketelaere", "charlz deh keh-teh-LAIR"], ["Malik Tillman", "MAH-lik TILL-man"], ["Hans Vanaken", "HAHNS vah-NAH-ken"], ["Romelu Lukaku", "ROH-meh-loo loo-KAH-koo"], ["Jeremy Doku", "JER-eh-mee DOH-koo"], ["Leandro Trossard", "lee-AN-dro TROSS-ard"], ["Folarin Balogun", "FOH-lah-rin BAL-oh-gun"], ["Matt Freese", "mat FREEZ"], ["Sebastian Berhalter", "seh-BAS-tee-an BUR-hawl-ter"], ["Giovanni Reyna", "jee-oh-VAH-nee RAY-nah"]],
    moments: ["9': De Ketelaere gives Belgium the lead.", "31': Tillman scores a free kick.", "90+3': Lukaku scores Belgium's fourth."],
    qs: [["Who won the match?", ["Belgium", "USA", "It was a draw"], "a"], ["Who scored the USA goal?", ["Malik Tillman", "Romelu Lukaku", "Matt Freese"], "a"], ["Belgium scored:", ["four goals", "one goal", "no goals"], "a"], ["The late Belgium goal was scored by:", ["Romelu Lukaku", "Folarin Balogun", "Tyler Adams"], "a"]],
    tf: [["Belgium scored in the 9th minute.", true], ["The USA goal was a free kick.", true], ["The half-time score was USA 1, Belgium 2.", true], ["Lukaku scored in added time.", true], ["USA won 4-1.", false]],
    wordBank: [["free kick", "a kick after a foul"], ["header", "when a player hits the ball with their head"], ["cross", "a pass from the side into the box"], ["added time", "extra minutes at the end of a half"], ["substitution", "when one player comes off and another player goes on"], ["control", "to keep the ball and manage the match"]],
    practice: ["free kick", "header", "cross", "save", "goal"],
    speak: [
      "Malik Tillman stands over the free kick for the USA. He bends it high toward goal, and it flies in! The USA are level!",
      "Trossard delivers from the left. Charles De Ketelaere climbs above the defender, heads it down, and Belgium are back in front!"
    ],
    speakTask: "Try one calm build-up line, then one loud goal line. Use: free kick, cross, header, level, in front."
  },
  {
    id: "WC2026_Columbia_Switzerland",
    teams: ["Switzerland", "Colombia"],
    score: "Switzerland 0 (4) - 0 (3) Colombia",
    title: "Switzerland Win on Penalties",
    facts: [["Final score", "Switzerland 0, Colombia 0"], ["Penalty shootout", "Switzerland 4, Colombia 3"], ["Winner", "Switzerland"], ["Key save", "Gregor Kobel saved Cucho Hernandez's penalty"], ["Final penalty", "Ruben Vargas scored the winning kick"]],
    story: [
      "Switzerland and Colombia played a very tense football match. Both teams worked hard, but neither side could score in normal time.",
      "Colombia started brightly. Jhon Arias had an early shot blocked, and Gustavo Puerta forced Gregor Kobel to make a strong save.",
      "Switzerland also created chances. Dan Ndoye and Fabian Rieder tested Colombia's goalkeeper, Camilo Vargas, but he stayed calm.",
      "The second half became more physical. Luis Suarez and Denis Zakaria were both shown yellow cards after bad fouls.",
      "In extra time, Colombia came very close. Jhon Lucumi hit the bar with a header from a Juan Fernando Quintero corner.",
      "The match finished 0-0, so it went to a penalty shootout. Davinson Sanchez hit the bar, Manuel Akanji missed high, and Gregor Kobel saved from Cucho Hernandez.",
      "Ruben Vargas took the final penalty for Switzerland. He shot into the bottom left corner, and Switzerland won the shootout 4-3."
    ],
    names: [["Gregor Kobel", "GREG-or KOH-bel"], ["Ruben Vargas", "ROO-ben VAR-gas"], ["Granit Xhaka", "GRAH-nit ZAH-kah"], ["Manuel Akanji", "MAN-wel ah-KAN-jee"], ["Dan Ndoye", "dan en-DOY"], ["Fabian Rieder", "FAH-bee-an REE-der"], ["Luis Diaz", "loo-EES DEE-as"], ["Juan Fernando Quintero", "hwan fer-NAN-doh kin-TEH-ro"], ["Cucho Hernandez", "KOO-choh her-NAN-dez"], ["Jaminton Campaz", "JAM-in-ton kam-PAZ"], ["Davinson Sanchez", "DAV-in-son SAN-chez"], ["Jhon Lucumi", "jon loo-koo-MEE"], ["Camilo Vargas", "kah-MEE-lo VAR-gas"]],
    moments: ["21': Kobel saves from Gustavo Puerta.", "99': Lucumi hits the bar with a header.", "120+11': Ruben Vargas wins the shootout."],
    qs: [["Who won the match?", ["Switzerland", "Colombia", "It was a draw"], "a"], ["The match was decided by:", ["a penalty shootout", "an early goal", "a red card"], "a"], ["Who saved Cucho Hernandez's penalty?", ["Gregor Kobel", "Camilo Vargas", "Luis Diaz"], "a"], ["The final shootout score was:", ["Switzerland 4, Colombia 3", "Switzerland 3, Colombia 4", "Switzerland 1, Colombia 0"], "a"]],
    tf: [["The match was 0-0 after extra time.", true], ["Jhon Lucumi hit the bar with a header.", true], ["Luis Suarez was shown a yellow card.", true], ["Ruben Vargas missed the final penalty.", false], ["Colombia won the shootout.", false]],
    wordBank: [["penalty shootout", "penalties used to decide a match after extra time"], ["yellow card", "a warning from the referee"], ["extra time", "more time played after 90 minutes"], ["bar", "the top part of the goal"], ["save", "when the goalkeeper stops a shot"], ["set piece", "a planned play after a free kick or corner"]],
    practice: ["penalty shootout", "save", "yellow card", "bar", "goal"],
    speak: [
      "Lucumi rises from the corner, heads it toward goal, and it crashes against the bar! Colombia are inches away in extra time!",
      "Cucho Hernandez steps forward in the shootout. He strikes it low, but Gregor Kobel dives to his left and makes a huge save for Switzerland!",
      "Ruben Vargas has the chance to win it. He runs up, shoots into the bottom corner, and Switzerland are through!"
    ],
    speakTask: "Call one tense shootout moment. Use: penalty shootout, save, bar, bottom corner, winner."
  }
];

function rows(rows) {
  return rows.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join("");
}

function nameList(names) {
  return names.map(([n, s]) => `<li>${n}: <span class="say">${s}</span></li>`).join("");
}

function story(paragraphs) {
  return paragraphs.map(p => `<p>${p}</p>`).join("");
}

function momentSvg(caption, i) {
  const panels = [
    `<svg viewBox="0 0 220 118" role="img" aria-label="${caption}">
      <defs>
        <marker id="arrow-save-${i}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#111"></path>
        </marker>
      </defs>
      <rect x="8" y="8" width="204" height="94" rx="2" fill="#fff" stroke="#111" stroke-width="2"></rect>
      <line x1="110" y1="8" x2="110" y2="102" stroke="#999" stroke-width="1" stroke-dasharray="4 4"></line>
      <rect x="150" y="27" width="48" height="48" fill="none" stroke="#111" stroke-width="2"></rect>
      <rect x="172" y="39" width="26" height="24" fill="none" stroke="#111" stroke-width="1.5"></rect>
      <path d="M150 27 L198 75 M198 27 L150 75 M162 27 L198 63 M150 39 L186 75" stroke="#bbb" stroke-width="1"></path>
      <circle cx="56" cy="70" r="8" fill="#fff" stroke="#111" stroke-width="2"></circle>
      <path d="M56 78 L56 95 M56 84 L42 78 M56 84 L70 76 M56 95 L45 110 M56 95 L69 109" stroke="#111" stroke-width="2" fill="none"></path>
      <path d="M68 73 C96 58, 124 51, 153 50" fill="none" stroke="#111" stroke-width="2" marker-end="url(#arrow-save-${i})"></path>
      <circle cx="153" cy="50" r="4" fill="#fff" stroke="#111" stroke-width="2"></circle>
      <circle cx="177" cy="49" r="8" fill="#fff" stroke="#111" stroke-width="2"></circle>
      <path d="M177 57 L177 76 M176 62 L157 54 M177 62 L195 52 M177 76 L164 91 M177 76 L191 91" stroke="#111" stroke-width="2" fill="none"></path>
      <text x="41" y="25" font-family="Arial" font-size="10" font-weight="700">shot</text>
      <text x="162" y="22" font-family="Arial" font-size="10" font-weight="700">save</text>
    </svg>`,
    `<svg viewBox="0 0 220 118" role="img" aria-label="${caption}">
      <defs>
        <marker id="arrow-cross-${i}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#111"></path>
        </marker>
      </defs>
      <rect x="8" y="8" width="204" height="94" rx="2" fill="#fff" stroke="#111" stroke-width="2"></rect>
      <path d="M8 82 Q32 82 32 102" fill="none" stroke="#999" stroke-width="1.5"></path>
      <rect x="152" y="26" width="46" height="48" fill="none" stroke="#111" stroke-width="2"></rect>
      <path d="M152 26 L198 74 M198 26 L152 74 M164 26 L198 62 M152 38 L188 74" stroke="#bbb" stroke-width="1"></path>
      <circle cx="38" cy="84" r="8" fill="#fff" stroke="#111" stroke-width="2"></circle>
      <path d="M38 92 L38 108 M38 98 L25 92 M38 98 L52 90" stroke="#111" stroke-width="2" fill="none"></path>
      <path d="M49 82 C83 42, 126 32, 158 42" fill="none" stroke="#111" stroke-width="2" marker-end="url(#arrow-cross-${i})"></path>
      <circle cx="132" cy="46" r="8" fill="#fff" stroke="#111" stroke-width="2"></circle>
      <path d="M132 54 L132 72 M132 59 L119 50 M132 59 L146 50 M132 72 L121 88 M132 72 L146 88" stroke="#111" stroke-width="2" fill="none"></path>
      <circle cx="158" cy="42" r="4" fill="#fff" stroke="#111" stroke-width="2"></circle>
      <text x="22" y="25" font-family="Arial" font-size="10" font-weight="700">cross</text>
      <text x="116" y="29" font-family="Arial" font-size="10" font-weight="700">header</text>
    </svg>`,
    `<svg viewBox="0 0 220 118" role="img" aria-label="${caption}">
      <defs>
        <marker id="arrow-goal-${i}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#111"></path>
        </marker>
      </defs>
      <rect x="8" y="8" width="204" height="94" rx="2" fill="#fff" stroke="#111" stroke-width="2"></rect>
      <rect x="152" y="25" width="48" height="50" fill="none" stroke="#111" stroke-width="2"></rect>
      <path d="M152 25 L200 75 M200 25 L152 75 M164 25 L200 63 M152 37 L190 75" stroke="#bbb" stroke-width="1"></path>
      <circle cx="63" cy="70" r="8" fill="#fff" stroke="#111" stroke-width="2"></circle>
      <path d="M63 78 L63 96 M63 84 L49 79 M63 84 L78 76 M63 96 L51 110 M63 96 L78 109" stroke="#111" stroke-width="2" fill="none"></path>
      <path d="M78 74 C105 59, 132 52, 174 56" fill="none" stroke="#111" stroke-width="2" marker-end="url(#arrow-goal-${i})"></path>
      <circle cx="174" cy="56" r="4" fill="#fff" stroke="#111" stroke-width="2"></circle>
      <circle cx="160" cy="49" r="8" fill="#fff" stroke="#111" stroke-width="2"></circle>
      <path d="M160 57 L160 75 M160 63 L146 54 M160 63 L176 70 M160 75 L148 91 M160 75 L174 91" stroke="#111" stroke-width="2" fill="none"></path>
      <text x="51" y="25" font-family="Arial" font-size="10" font-weight="700">finish</text>
      <text x="167" y="22" font-family="Arial" font-size="10" font-weight="700">goal</text>
    </svg>`
  ];
  return `<figure>${panels[i % panels.length]}<figcaption>${caption}</figcaption></figure>`;
}

function correctIndex(q) {
  return q[2].charCodeAt(0) - 97;
}

function targetCorrectIndex(matchId, questionIndex) {
  const patterns = [
    [0, 2, 1, 0],
    [1, 0, 2, 1],
    [2, 1, 0, 2],
    [0, 1, 2, 0],
    [1, 2, 0, 1],
    [2, 0, 1, 2]
  ];
  const seed = [...matchId].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return patterns[seed % patterns.length][questionIndex % 4];
}

function choiceOrderFor(q, matchId, questionIndex) {
  const originalCorrect = correctIndex(q);
  const target = targetCorrectIndex(matchId, questionIndex);
  const order = [0, 1, 2].filter(index => index !== originalCorrect);
  order.splice(target, 0, originalCorrect);
  return order;
}

function orderedChoices(q, matchId, questionIndex) {
  return choiceOrderFor(q, matchId, questionIndex).map(originalIndex => ({
    text: q[1][originalIndex],
    originalIndex
  }));
}

function correctLetter(q, matchId, questionIndex) {
  const originalCorrect = correctIndex(q);
  const displayedIndex = orderedChoices(q, matchId, questionIndex).findIndex(choice => choice.originalIndex === originalCorrect);
  return String.fromCharCode(97 + displayedIndex);
}

function qList(m) {
  return m.qs.map((q, questionIndex) => `<li>${q[0]}<ul class="choices">${orderedChoices(q, m.id, questionIndex).map((choice, i) => `<li>${String.fromCharCode(97 + i)}. ${choice.text}</li>`).join("")}</ul></li>`).join("");
}

function tfList(tf) {
  return tf.map(([t]) => `<li>${t} ___</li>`).join("");
}

function wordRows(words, draw) {
  return words.map(([w, m]) => `<tr><td>${w}</td><td>${m}</td>${draw ? "<td></td>" : ""}</tr>`).join("");
}

function speakBox(m) {
  return `<section class="box speak-box"><h2>Speak Like a Commentator</h2>${m.speak.map(line => `<p>"${line}"</p>`).join("")}<p><strong>Your turn:</strong> ${m.speakTask}</p></section>`;
}

function header(m) {
  return `<header><div class="team">${flag(m.teams[0])}<div class="team-name">${m.teams[0]}</div></div><div><h1>${m.title}</h1><div class="score">${m.score}</div></div><div class="team"><div class="team-name">${m.teams[1]}</div>${flag(m.teams[1])}</div></header>`;
}

function css(mode) {
  const four = mode === "four";
  return `<style>
:root{--ink:#111;--muted:#555;--line:#cfcfcf;--soft:#f5f5f5}*{box-sizing:border-box}body{margin:0;color:var(--ink);background:#ddd;font-family:Arial,Helvetica,sans-serif;font-size:${four ? "15.5px" : "14px"};line-height:${four ? "1.5" : "1.45"}}.page{width:210mm;${four ? "height:297mm;" : "min-height:297mm;"}margin:12px auto;padding:${four ? "16mm" : "16mm"};background:#fff;box-shadow:0 3px 18px rgba(0,0,0,.18);overflow:hidden;page-break-after:always}.page:last-child{page-break-after:auto}header{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;padding-bottom:10px;border-bottom:2px solid var(--ink)}.team{display:flex;gap:9px;align-items:center}.team:last-child{justify-content:flex-end;text-align:right}.team-name{font-size:${four ? "20px" : "20px"};font-weight:800}h1{margin:0 0 3px;font-size:${four ? "26px" : "24px"};line-height:1.08;text-align:center}.score{text-align:center;font-size:${four ? "21px" : "20px"};font-weight:800}.flag{width:44px;height:29px;border:1px solid #333;flex:0 0 auto}section{margin-top:${four ? "14px" : "15px"}}h2{margin:0 0 7px;padding-bottom:4px;border-bottom:1px solid var(--line);font-size:${four ? "20px" : "17px"}}p{margin:0 0 ${four ? "9px" : "8px"}}.box{border:1px solid var(--line);padding:${four ? "10px" : "10px"};background:#fff}.speak-box{padding:${four ? "8px 10px" : "10px"}}.speak-box p{margin-bottom:${four ? "4px" : "8px"}}.speak-box h2{font-size:${four ? "17px" : "17px"};margin-bottom:4px}.soft{background:var(--soft)}table{width:100%;border-collapse:collapse}th,td{border:1px solid var(--line);padding:${four ? "7px" : "6px"};vertical-align:top}th{background:var(--soft);text-align:left}ol,ul{margin:0;padding-left:${four ? "22px" : "21px"}}li{margin-bottom:${four ? "7px" : "5px"}}.two-col{display:grid;grid-template-columns:1fr 1fr;gap:14px}.intro-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}.story{columns:2;column-gap:18px}.story p{break-inside:avoid}.pronunciation-grid{display:grid;grid-template-columns:1fr 1fr;gap:${four ? "6px 14px" : "6px 12px"};margin:0;padding:0;list-style:none}.pronunciation-grid li{margin:0;padding-bottom:4px;border-bottom:1px dotted var(--line)}.say{color:var(--muted);font-weight:700}.sketch-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:12px}figure{margin:0;border:1px solid var(--line);padding:8px;min-height:${four ? "126px" : "154px"}}figcaption{margin-top:5px;font-size:${four ? "13px" : "12px"};font-weight:700;text-align:center}svg{display:block;max-width:100%;height:auto}.choices{margin-top:5px;padding-left:0;list-style:none}.choices li{margin-bottom:4px}.answer-line{display:block;height:${four ? "20px" : "20px"};border-bottom:1px solid #777;margin-top:5px}.word-box{padding:8px;border:1px solid var(--ink);text-align:center;font-weight:700;background:#fff;margin-bottom:7px}.teacher{font-size:13px;line-height:1.4}.page-break{break-before:page;page-break-before:always}@page{size:A4 portrait;margin:0}@media print{body{background:#fff}.page{width:210mm;${four ? "height:297mm;" : "min-height:0;"}margin:0;padding:${four ? "16mm" : "12mm"};box-shadow:none}}</style>`;
}

function printable(m) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${m.title}</title>${css("printable")}</head><body><main class="page">${header(m)}<section class="intro-grid"><div class="box soft"><h2>Quick Facts</h2><table>${rows(m.facts)}</table></div><div class="box"><h2>Before You Read</h2><ol><li>What do you know about these teams?</li><li>Which key moment sounds most exciting?</li><li>What should a team do when the match is close?</li></ol></div></section><section class="box"><h2>Name Pronunciation Guide</h2><ul class="pronunciation-grid">${nameList(m.names)}</ul></section><section><h2>Key Moments</h2><div class="sketch-grid">${m.moments.map(momentSvg).join("")}</div></section><section><h2>The Match</h2><div class="story">${story(m.story)}</div></section><section class="page-break"><h2>Football Word Bank</h2><table><tr><th>Word</th><th>Meaning</th><th>Draw or translate</th></tr>${wordRows(m.wordBank, true)}</table></section><section class="two-col"><div><h2>Read and Choose</h2><ol>${qList(m)}</ol></div><div><h2>True or False</h2><ol>${tfList(m.tf)}</ol></div></section><section><h2>Answer in a Sentence</h2><ol><li>What was the most important moment?<span class="answer-line"></span></li><li>Which player helped their team most?<span class="answer-line"></span></li><li>How did the winning team score?<span class="answer-line"></span></li><li>How do you think the losing team felt?<span class="answer-line"></span></li></ol></section>${speakBox(m)}<section class="two-col"><div><h2>Language Practice</h2><div class="word-box">${m.practice.join(" | ")}</div><ol>${m.practice.map((w, i) => `<li>Use "${w}" in a football sentence: ______.</li>`).join("")}</ol></div><div><h2>Writing Task</h2><p>Write 5 sentences about the match.</p><ol><li>The match was between<span class="answer-line"></span></li><li>In the first half<span class="answer-line"></span></li><li>The key moment was<span class="answer-line"></span></li><li>The final score was<span class="answer-line"></span></li><li>I think the match was<span class="answer-line"></span></li></ol></div></section></main></body></html>`;
}

function fourPage(m) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${m.title} - 4 Page Reader</title>${css("four")}</head><body><section class="page">${header(m)}<section class="box"><h2>The Match</h2>${story(m.story)}</section><section class="box"><h2>Name Pronunciation Guide</h2><ul class="pronunciation-grid">${nameList(m.names)}</ul></section></section><section class="page"><section class="box soft"><h2>Quick Facts</h2><table>${rows(m.facts)}</table></section><section class="box"><h2>Before You Read</h2><ol><li>What do you know about these teams?</li><li>Which key moment sounds most exciting?</li><li>What should a team do when the match is close?</li></ol></section><section><h2>Key Moments</h2><div class="sketch-grid">${m.moments.map(momentSvg).join("")}</div></section></section><section class="page"><section class="box"><h2>Football Word Bank</h2><table><tr><th>Word</th><th>Meaning</th><th>Draw or translate</th></tr>${wordRows(m.wordBank, true)}</table></section><section class="box"><h2>Read and Choose</h2><ol>${qList(m)}</ol></section></section><section class="page"><section class="two-col"><div class="box"><h2>True or False</h2><ol>${tfList(m.tf)}</ol></div><div class="box"><h2>Language Practice</h2><div class="word-box">${m.practice.join(" | ")}</div><ol>${m.practice.map(w => `<li>Use "${w}" in a football sentence: ______.</li>`).join("")}</ol></div></section><section class="two-col"><div class="box"><h2>Answer in a Sentence</h2><ol><li>What was the most important moment?<span class="answer-line"></span></li><li>Which player helped their team most?<span class="answer-line"></span></li><li>How did the winning team score?<span class="answer-line"></span></li><li>How do you think the losing team felt?<span class="answer-line"></span></li></ol></div><div class="box"><h2>Writing Task</h2><p>Write 5 sentences about the match.</p><ol><li>The match was between<span class="answer-line"></span></li><li>In the first half<span class="answer-line"></span></li><li>The key moment was<span class="answer-line"></span></li><li>The final score was<span class="answer-line"></span></li><li>I think the match was<span class="answer-line"></span></li></ol></div></section>${speakBox(m)}</section></body></html>`;
}

const pdfWidth = 595.28;
const pdfHeight = 841.89;
const pdfMargin = 48;

function pdfSafe(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(value, maxChars) {
  const words = String(value).split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function pdfWriter() {
  const ops = [];
  return {
    ops,
    text(x, y, value, size = 11, font = "F1") {
      ops.push(`BT /${font} ${size} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${pdfSafe(value)}) Tj ET`);
    },
    lines(x, y, value, maxChars, size = 11, leading = 15) {
      let cursor = y;
      for (const line of wrapText(value, maxChars)) {
        this.text(x, cursor, line, size);
        cursor -= leading;
      }
      return cursor;
    },
    line(x1, y1, x2, y2) {
      ops.push(`0 0 0 RG ${x1} ${y1} m ${x2} ${y2} l S`);
    }
  };
}

function pdfHeader(p, m) {
  p.text(pdfMargin, pdfHeight - 50, m.teams[0], 13, "F2");
  p.text(pdfWidth - pdfMargin - 115, pdfHeight - 50, m.teams[1], 13, "F2");
  p.text(pdfMargin + 118, pdfHeight - 50, m.title, 18, "F2");
  p.text(pdfMargin + 168, pdfHeight - 72, m.score, 13, "F2");
  p.line(pdfMargin, pdfHeight - 92, pdfWidth - pdfMargin, pdfHeight - 92);
}

function pdfTitle(p, y, title) {
  p.text(pdfMargin, y, title, 15, "F2");
  p.line(pdfMargin, y - 7, pdfWidth - pdfMargin, y - 7);
  return y - 24;
}

function pdfBullets(p, y, items, size = 10.5) {
  for (const item of items) {
    p.text(pdfMargin + 4, y, "-", size);
    y = p.lines(pdfMargin + 16, y, item, 82, size, 14);
    y -= 3;
  }
  return y;
}

function pdfPage(m, draw) {
  const p = pdfWriter();
  pdfHeader(p, m);
  draw(p);
  return p.ops.join("\n");
}

function pdfQuestionLines(m) {
  return m.qs.flatMap((q, questionIndex) => [
    `${questionIndex + 1}. ${q[0]}`,
    ...orderedChoices(q, m.id, questionIndex).map((choice, choiceIndex) => `   ${String.fromCharCode(97 + choiceIndex)}. ${choice.text}`)
  ]);
}

function simplePdf(m) {
  const pageStreams = [
    pdfPage(m, p => {
      let y = pdfTitle(p, pdfHeight - 122, "The Match");
      for (const paragraph of m.story) y = p.lines(pdfMargin, y, paragraph, 86, 11.5, 15) - 6;
      y = pdfTitle(p, y - 6, "Name Pronunciation Guide");
      pdfBullets(p, y, m.names.map(([name, sound]) => `${name}: ${sound}`), 9.5);
    }),
    pdfPage(m, p => {
      let y = pdfTitle(p, pdfHeight - 122, "Quick Facts");
      y = pdfBullets(p, y, m.facts.map(([label, value]) => `${label}: ${value}`), 11);
      y = pdfTitle(p, y - 8, "Before You Read");
      y = pdfBullets(p, y, ["What do you know about these teams?", "Which key moment sounds most exciting?", "What should a team do when the match is close?"], 11);
      y = pdfTitle(p, y - 8, "Key Moments");
      pdfBullets(p, y, m.moments, 11);
    }),
    pdfPage(m, p => {
      let y = pdfTitle(p, pdfHeight - 122, "Football Word Bank");
      y = pdfBullets(p, y, m.wordBank.map(([word, meaning]) => `${word}: ${meaning}`), 10.5);
      y = pdfTitle(p, y - 8, "Read and Choose");
      pdfBullets(p, y, pdfQuestionLines(m), 9.8);
    }),
    pdfPage(m, p => {
      let y = pdfTitle(p, pdfHeight - 122, "True or False");
      y = pdfBullets(p, y, m.tf.map(([item]) => `${item} ___`), 11);
      y = pdfTitle(p, y - 8, "Language Practice");
      y = pdfBullets(p, y, m.practice.map(word => `Use "${word}" in a football sentence: ______.`), 10.5);
      y = pdfTitle(p, y - 8, "Speak Like a Commentator");
      y = pdfBullets(p, y, [...m.speak, `Your turn: ${m.speakTask}`], 10);
      y = pdfTitle(p, y - 8, "Writing Task");
      pdfBullets(p, y, ["The match was between ____________________.", "The key moment was ____________________.", "I think the match was ____________________."], 10);
    })
  ];

  const objects = [];
  const add = body => {
    objects.push(body);
    return objects.length;
  };
  const font = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const bold = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const pageIds = [];
  for (const content of pageStreams) {
    const stream = Buffer.from(content, "utf8");
    const contentId = add(`<< /Length ${stream.length} >>\nstream\n${content}\nendstream`);
    pageIds.push(add(`<< /Type /Page /Parent 0 0 R /MediaBox [0 0 ${pdfWidth} ${pdfHeight}] /Resources << /Font << /F1 ${font} 0 R /F2 ${bold} 0 R >> >> /Contents ${contentId} 0 R >>`));
  }
  const pagesId = add("");
  const catalogId = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  for (const id of pageIds) objects[id - 1] = objects[id - 1].replace("/Parent 0 0 R", `/Parent ${pagesId} 0 R`);

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((obj, i) => {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, "utf8");
}

const targetIds = process.argv.slice(2);
const matchesToGenerate = targetIds.length ? matches.filter(m => targetIds.includes(m.id)) : matches;
const missingIds = targetIds.filter(id => !matches.some(m => m.id === id));

if (missingIds.length) {
  throw new Error(`Unknown match id: ${missingIds.join(", ")}`);
}

for (const m of matchesToGenerate) {
  fs.writeFileSync(path.join(outDir, `${m.id}_printable_reader.html`), printable(m));
  fs.writeFileSync(path.join(outDir, `${m.id}_4page_portrait.html`), fourPage(m));
  fs.writeFileSync(path.join(outDir, `${m.id}_4page_portrait.pdf`), simplePdf(m));
}

console.log(`Generated ${matchesToGenerate.length * 2} HTML files and ${matchesToGenerate.length} PDF files.`);
