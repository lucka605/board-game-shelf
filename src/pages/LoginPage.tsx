import { Dices, Sparkles } from 'lucide-react'
import Login from '../components/Login'
export default function LoginPage() {
  return (
    <main className="login-layout">
      <section className="login-story">
        <a className="brand" href="/login">
          <span className="brand-icon">
            <Dices />
          </span>
          BoardGameShelf<span className="brand-dot">.</span>
        </a>
        <div>
          <span className="eyebrow">GOOD GAMES. GREAT COMPANY.</span>
          <h1>
            Every box holds
            <br />a new adventure.
          </h1>
          <p>
            Your favorite games, your next game night, and the friends who
            borrowed your Catan. All in one happy place.
          </p>
          <div className="game-stack" aria-hidden="true">
            <div>
              THE ART OF PLAY <span>✦</span>
            </div>
            <div>
              ONE MORE ROUND <span>◈</span>
            </div>
            <div>
              GOOD COMPANY <span>♟</span>
            </div>
          </div>
        </div>
        <p className="story-footer">
          <Sparkles size={16} /> A little organization. A lot more play.
        </p>
      </section>
      <section className="login-side">
        <div className="login-card">
          <span className="eyebrow">YOUR NEXT GAME NIGHT STARTS HERE</span>
          <h2>Welcome to your shelf.</h2>
          <p className="muted">Sign in and make room for more good times.</p>
          <Login />
        </div>
        <p className="login-footnote">Made for the love of tabletop.</p>
      </section>
    </main>
  )
}
