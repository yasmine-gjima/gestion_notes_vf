export function formatApiError(error) {
  if (!error.response) {
    const code = error.code
    if (code === 'ECONNABORTED') {
      return 'La requête a expiré. Le serveur met trop de temps à répondre.'
    }
    if (code === 'ERR_NETWORK' || error.message === 'Network Error') {
      return (
        'Connexion au serveur impossible. Vérifiez que Laravel est démarré : ' +
        '« php artisan serve » dans le dossier backend. En développement, ' +
        'laissez VITE_API_URL vide dans frontend/.env pour utiliser le proxy Vite.'
      )
    }
  }

  const status = error.response?.status
  const data = error.response?.data

  if (status === 422 && data?.errors) {
    return Object.values(data.errors)
      .flat()
      .filter(Boolean)
      .join(' ')
  }

  if (data?.message) {
    return data.message
  }

  return error.message || 'Une erreur est survenue.'
}
