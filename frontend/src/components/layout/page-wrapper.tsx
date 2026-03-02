import { Header } from './header'

interface PageWrapperProps {
  title: string
  description?: string
  actions?: React.ReactNode
  children: React.ReactNode
}

export function PageWrapper({ title, description, actions, children }: PageWrapperProps) {
  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <Header title={title} description={description} actions={actions} />
      <main className="flex-1 p-6">{children}</main>
    </div>
  )
}
