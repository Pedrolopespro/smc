const form = document.getElementById('orc-form');
const steps = [...form.querySelectorAll('.step')];
const $ = (id) => document.getElementById(`orc-${id}`);
let atual = 0;

function mostrar(i, focar = true) {
  atual = i;
  steps.forEach((s, n) => { s.hidden = n !== i; });
  const etapa = Math.min(i + 1, 3);
  $('count').textContent = i < 3 ? `Etapa ${etapa} de 3` : 'Resumo';
  $('fill').style.width = `${(etapa / 3) * 100}%`;
  $('fill').parentElement.setAttribute('aria-valuenow', etapa);
  $('voltar').hidden = i === 0;
  $('avancar').hidden = i === 3;
  $('avancar').textContent = i === 2 ? 'Revisar pedido' : 'Continuar';
  $('erro').textContent = '';
  if (focar) { steps[i].querySelector('h3').focus({ preventScroll: true }); document.getElementById('orcamento').scrollIntoView({ block: 'start' }); }
}

function valido() {
  const campos = [...steps[atual].querySelectorAll('input, select, textarea')];
  const falta = campos.find((c) => !c.checkValidity() || (c.required && !c.value.trim()));
  if (falta) {
    $('erro').textContent = 'Preencha todos os campos desta etapa para continuar.';
    falta.focus();
    return false;
  }
  const d = new FormData(form);
  if (atual === 1 && d.get('fim') < d.get('inicio')) {
    $('erro').textContent = 'A data de término não pode ser antes da data de início.';
    return false;
  }
  return true;
}

function resumo() {
  const d = Object.fromEntries(new FormData(form));
  const data = (x) => x.split('-').reverse().join('/');
  return [
    `Veículo: ${d.veiculo}`,
    `Motorista bilíngue: ${d.motorista}`,
    `Local do serviço: ${d.local}`,
    `Datas: ${data(d.inicio)} a ${data(d.fim)}`,
    `Especificações: ${d.detalhes.trim() || '—'}`,
    `Nome: ${d.nome}`,
    `WhatsApp: ${d.telefone}`,
  ].join('\n');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (atual > 2 || !valido()) return;
  if (atual === 2) {
    const texto = resumo();
    $('resumo').textContent = texto;
    $('zap').href = `https://wa.me/5561995764040?text=${encodeURIComponent(`Pedido de orçamento\n\n${texto}`)}`;
  }
  mostrar(atual + 1);
});
$('voltar').addEventListener('click', () => mostrar(atual - 1));
mostrar(0, false);
form.addEventListener('input', () => { $('erro').textContent = ''; });
