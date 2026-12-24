import { Link } from 'react-router'
import { SearchLink } from '@/features/search/SearchLink'
import { Button } from '@/shared/ui/Button'
import { Message } from '@/shared/ui/Message'

export function RouteError() {
  return (
    <Message title="This page stopped working">
      <p>Reload to try again. Everything you've marked is still saved.</p>
      <Button onClick={() => location.reload()}>Reload</Button>
    </Message>
  )
}

export function NotFound() {
  return (
    <Message title="There's nothing on this channel">
      <title>Page not found | Binge</title>
      <p>
        The address may be mistyped. <Link to="/">Go to the home page</Link> or{' '}
        <SearchLink>search for a show</SearchLink>.
      </p>
    </Message>
  )
}
