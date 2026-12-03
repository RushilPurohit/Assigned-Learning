export async function githubInfoLoader() {
  const response = await fetch('https://api.github.com/users/RushilPurohit')

  if (!response.ok) {
    throw new Error(`GitHub profile request failed (${response.status}).`)
  }

  return response.json()
}
