const API_URL = 'https://servicodados.ibge.gov.br/api/v1/paises/';
const container = document.getElementById('countries');

if (!container) {
  console.error('Container #countries não encontrado');
}

async function carregarPaises() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      container.innerHTML = '<p>Erro ao carregar países.</p>';
      return;
    }

    const paises = await response.json();

    paises.forEach(pais => {
      const iso = pais?.id?.['ISO-3166-1-ALPHA-2'] || pais?.id?.['ISO-3166-1-ALPHA-3'] || '';
      const cardLink = document.createElement('a');
      cardLink.className = 'card';
      cardLink.href = `detalhes.html?id=${encodeURIComponent(iso)}`;
      cardLink.innerHTML = `
        <h2>${pais.nome?.abreviado || pais.nome?.popular || '—'}</h2>
        <p><strong>Região:</strong> ${pais.localizacao?.regiao?.nome || 'N/A'}</p>
      `;
      container.appendChild(cardLink);
    });
  } catch (err) {
    console.error(err);
    if (container) container.innerHTML = '<p>Erro de rede ao carregar países.</p>';
  }
}

carregarPaises();