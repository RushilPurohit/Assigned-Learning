import { useLoaderData } from 'react-router-dom'

export default function Github() {
  const profile = useLoaderData()

  return (
    <main className="site-main page-width page-content">
      <header className="page-heading">
        <div className="eyebrow"><span className="eyebrow-dot" />GitHub profile</div>
        <h1 className="page-title">A little more about the account.</h1>
        <p className="page-description">
          Public profile details, loaded directly from GitHub.
        </p>
      </header>

      <article className="github-card">
        <img className="github-avatar" src={profile.avatar_url} alt={`${profile.login} profile`} />
        <div>
          <h2 className="github-name">{profile.name || profile.login}</h2>
          <a className="github-login" href={profile.html_url} target="_blank" rel="noreferrer">
            @{profile.login} <span aria-hidden="true">↗</span>
          </a>
          {profile.bio && <p className="github-bio">{profile.bio}</p>}
          <div className="github-stats" aria-label="GitHub profile statistics">
            <span className="github-stat"><strong>{profile.followers.toLocaleString()}</strong> followers</span>
            <span className="github-stat"><strong>{profile.following.toLocaleString()}</strong> following</span>
            <span className="github-stat"><strong>{profile.public_repos.toLocaleString()}</strong> repositories</span>
          </div>
        </div>
      </article>
    </main>
  )
}
