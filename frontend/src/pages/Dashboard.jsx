export default function Dashboard({ user }) {
  return <main><h1>Dashboard</h1><p>Signed in as {user.displayName} ({user.email}).</p></main>;
}
