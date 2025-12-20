
const params = new URLSearchParams(window.location.search);
const id = params.get('id');
const container = document.getElementById('detalhes');

function showMessage(text) {
  container.innerHTML = `<p>${text}</p>`;
}

function formatNumber(value) {
  if (value == null) return 'N/A';

  // BigInt (nós queremos apenas formatar o inteiro)
  if (typeof value === 'bigint') {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  // Strings: tenta detectar inteiro ou número; se for inteiro, faz agrupamento manual
  if (typeof value === 'string') {
    const s = value.trim();
    if (/^[+-]?\d+$/.test(s)) {
      return s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
    const num = Number(s);
    if (Number.isFinite(num)) return new Intl.NumberFormat('pt-BR').format(num);
    return s;
  }

  // Numbers
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 'N/A';
    // Se maior que MAX_SAFE_INTEGER, formata a parte inteira por string
    if (Math.abs(value) > Number.MAX_SAFE_INTEGER) {
      const intStr = Math.trunc(value).toString();
      return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
    return new Intl.NumberFormat('pt-BR').format(value);
  }

  // Fallback geral: stringify e tentar agrupar inteiros
  const s = String(value);
  if (/^[+-]?\d+$/.test(s)) return s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return s;
}

async function carregarDetalhes() {
  if (!id) {
    showMessage('ID do país não informado.');
    return;
  }

  showMessage('Carregando…');

  try {
    const res = await fetch(
      `https://servicodados.ibge.gov.br/api/v1/paises/${encodeURIComponent(id)}`
    );
    if (!res.ok) {
      showMessage('Erro ao buscar dados. Tente novamente mais tarde.');
      return;
    }

    const data = await res.json();
    const pais = Array.isArray(data) ? data[0] : data;
    if (!pais) {
      showMessage('País não encontrado.');
      return;
    }

    const nome = pais?.nome?.abreviado || pais?.nome?.popular || 'N/A';
    const capital = pais?.governo?.capital?.nome || 'N/A';
    const regiao = pais?.localizacao?.regiao?.nome || 'N/A';
    const subRegiao = pais?.localizacao?.['sub-regiao']?.nome || 'N/A';
    const historico = pais?.historico || 'N/A';
    const area = formatNumber(pais?.area?.total);

    container.innerHTML = `
          <h1>${nome}</h1>
          <p><strong>Capital:</strong> ${capital}</p>
          <p><strong>Região:</strong> ${regiao}</p>
          <p><strong>Sub-região:</strong> ${subRegiao}</p>
          <p><strong>Área:</strong> ${area} km²</p>
          <p><strong>Histórico:</strong> ${historico}</p>
        `;
  } catch (err) {
    console.error(err);
    showMessage('Ocorreu um erro de rede. Verifique sua conexão.');
  }
}

carregarDetalhes();