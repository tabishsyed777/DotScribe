const dots = ["1", "12", "14", "145", "15", "124", "1245", "125", "24", "245", "13", "123", "134", "1345", "135", "1234", "12345", "1235", "234", "2345", "136", "1236", "2456", "1346", "13456", "1356"];

const cells = document.querySelector('#cells');
const words = document.querySelector('#words');
const match = document.querySelector('#match');
function decode() {
  const vocab = [...new Set(words.value.trim().split(/[, ]+/))];
  if (vocab.some(w => !/^[a-z]{2}$/.test(w))) {
    match.textContent = 'Enter two-letter lowercase words separated by commas or spaces.';
    return;
  }
  const raised = Array.from(cells.querySelectorAll('button'), b => b.getAttribute('aria-pressed') === 'true');
  const scores = vocab.map(w => raised.reduce((sum, on, i) => {
    const letter = w.charCodeAt(Math.floor(i/6)) - 97;
    return sum + Number(on !== dots[letter].includes(String(i%6+1)));
  }, 0));
  const min = Math.min(...scores);
  const nearest = vocab.filter((w,i) => scores[i] === min).sort();
  const heading = document.createElement('strong');
  heading.textContent = nearest.length > 1 ? 'Tied candidates' : min > 1 ? 'No close match' : 'Decoded · '+nearest[0];
  match.replaceChildren(heading, 'Nearest: '+nearest.join(', ')+' · '+min+' dot'+(min === 1 ? '' : 's')+' different');
}
function reset() {
  cells.replaceChildren();
  words.value = words.defaultValue;
  ['100001','110000'].forEach((bits,i) => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    [...bits].forEach((bit,j) => {
      const btn = document.createElement('button');
      btn.textContent = j+1;
      btn.setAttribute('aria-label','Cell '+(i+1)+', dot '+(j+1));
      btn.setAttribute('aria-pressed', bit === '1');
      btn.onclick = () => {
        btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') !== 'true');
        decode();
      };
      cell.append(btn);
    });
    cells.append(cell);
  });
  decode();
}
words.oninput = decode;
document.querySelector('#reset').onclick = reset;
reset();
