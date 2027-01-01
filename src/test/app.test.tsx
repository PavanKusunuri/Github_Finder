import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { describe, expect, it } from 'vitest'
import { routes } from '../routes'
import { json, mockGitHub } from './fixtures'

function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return { router, actor: userEvent.setup() }
}

describe('app', () => {
  it('searches, opens a profile and shows its details', async () => {
    mockGitHub()
    const { router, actor } = renderApp()

    await actor.type(screen.getByRole('textbox', { name: 'Search GitHub users' }), 'octo{Enter}')
    await actor.click(await screen.findByRole('link', { name: 'octo' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Octo Cat' })).toBeInTheDocument()
    expect(screen.getByText('Lisbon')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'tool' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Repositories by primary language' })).toBeInTheDocument()

    await actor.click(screen.getByRole('link', { name: 'Back to search' }))
    expect(router.state.location.search).toBe('?q=octo')
  })

  it('follows searches started from the command menu', async () => {
    mockGitHub()
    const { actor } = renderApp('/?q=first')

    await actor.keyboard('{Control>}k{/Control}')
    await actor.type(screen.getByRole('combobox', { name: /command/i }), 'second{Enter}')

    expect(screen.getByRole('textbox', { name: 'Search GitHub users' })).toHaveValue('second')
  })

  it('searches after a typing pause', async () => {
    mockGitHub()
    const { router, actor } = renderApp()

    await actor.type(screen.getByRole('textbox', { name: 'Search GitHub users' }), 'octo')

    expect(await screen.findByRole('link', { name: 'octo' }, { timeout: 2000 })).toBeInTheDocument()
    expect(router.state.location.search).toBe('?q=octo')
  })

  it('asks for a term when the search is empty', async () => {
    const fetchMock = mockGitHub()
    const { actor } = renderApp()

    await actor.click(screen.getByRole('button', { name: 'Search' }))

    expect(screen.getByRole('status')).toHaveTextContent('Type a name or username to search.')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('explains a rate limit and offers a retry', async () => {
    mockGitHub({ '/search/users': () => json({}, { status: 429 }) })
    renderApp('/?q=octo')

    expect(await screen.findByRole('alert')).toHaveTextContent('limit for anonymous requests')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })

  it('saves a profile for later', async () => {
    mockGitHub()
    const { router, actor } = renderApp('/user/octo')

    await actor.click(await screen.findByRole('button', { name: 'Save' }))
    await router.navigate('/')

    expect(await screen.findByRole('heading', { name: 'Saved' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Recently viewed' })).not.toBeInTheDocument()
  })

  it('opens the command menu from the keyboard and navigates', async () => {
    mockGitHub()
    const { router, actor } = renderApp()

    await actor.keyboard('{Control>}k{/Control}')
    await actor.type(screen.getByRole('combobox'), 'about{Enter}')

    expect(router.state.location.pathname).toBe('/about')
  })

  it('shows featured projects even when GitHub is unavailable', async () => {
    mockGitHub({ '/users/PavanKusunuri': () => json({}, { status: 500 }) })
    renderApp('/showcase')

    expect(await screen.findByRole('alert')).toHaveTextContent('500')
    expect(screen.getByRole('link', { name: /ScaleLab/ })).toHaveAttribute('href', 'https://scalelab-chi.vercel.app')
  })
})
