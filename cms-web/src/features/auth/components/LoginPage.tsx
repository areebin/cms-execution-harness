import type { FormEvent } from 'react';

import './login-page.css';

export type LoginPageProps = {
  email: string;
  password: string;
  busy: boolean;
  error: string | null;
  onEmailChange(value: string): void;
  onPasswordChange(value: string): void;
  onSubmit(): void;
};

export function LoginPage(props: LoginPageProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    props.onSubmit();
  };

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <p className="login-card__eyebrow">CMS Admin</p>
        <h1 id="login-title">Sign in to CMS</h1>
        <p className="login-card__intro">Manage content, media, users, and publishing.</p>
        <form onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              autoComplete="username"
              required
              value={props.email}
              onChange={(event) => props.onEmailChange(event.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={props.password}
              onChange={(event) => props.onPasswordChange(event.target.value)}
            />
          </label>
          {props.error ? <p role="alert">{props.error}</p> : null}
          <button type="submit" disabled={props.busy}>
            {props.busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  );
}
