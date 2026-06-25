function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.className = `toast ${type}`;
  setTimeout(() => toast.classList.add('hidden'), 2800);
}

function readBook(button) {
  try {
    return JSON.parse(button.dataset.book || '{}');
  } catch (_) {
    return {};
  }
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success) {
    throw new Error(data.erro || 'Não foi possível concluir a ação.');
  }

  return data;
}

function updateCard(button, isFavorite) {
  button.classList.toggle('fav-btn--active', isFavorite);
  button.textContent = isFavorite ? '♥ Salvo' : '♡ Salvar';

  const cover = button.closest('.book-card')?.querySelector('.card-cover');
  const badge = cover?.querySelector('.fav-badge');

  if (isFavorite && cover && !badge) {
    const nextBadge = document.createElement('span');
    nextBadge.className = 'fav-badge';
    nextBadge.textContent = '♥';
    cover.appendChild(nextBadge);
  }

  if (!isFavorite && badge) badge.remove();
}

function updateDetail(button, isFavorite) {
  button.classList.toggle('fav-btn--active', isFavorite);
  button.innerHTML = isFavorite
    ? '♥ &nbsp;Salvo nos Favoritos'
    : '♡ &nbsp;Salvar nos Favoritos';
}

async function saveFavorite(button) {
  return requestJson('/favoritos', {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(readBook(button))
  });
}

async function deleteFavorite(button) {
  return requestJson(`/favoritos/${encodeURIComponent(button.dataset.id)}`, {
    method: 'DELETE',
    headers: { 'Accept': 'application/json' }
  });
}

async function toggleFavorite(button, updateView) {
  const isFavorite = button.classList.contains('fav-btn--active');
  button.disabled = true;

  try {
    if (isFavorite) {
      await deleteFavorite(button);
      updateView(button, false);
      showToast('Removido dos favoritos');
    } else {
      await saveFavorite(button);
      updateView(button, true);
      showToast('Adicionado aos favoritos ♥');
    }
  } catch (err) {
    showToast(err.message || 'Erro ao atualizar favorito.', 'error');
  } finally {
    button.disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.fav-btn:not(.fav-btn--remove)').forEach(button => {
    button.addEventListener('click', event => {
      event.preventDefault();
      toggleFavorite(button, updateCard);
    });
  });

  const detailButton = document.getElementById('fav-btn');
  if (detailButton) {
    detailButton.addEventListener('click', () => toggleFavorite(detailButton, updateDetail));
  }
});
