import { useState } from 'react'
import { Plus, Search, Users } from 'lucide-react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { ListSkeleton } from '@/components/shared/loading-skeleton'
import { Pagination } from '@/components/shared/pagination'
import { ContactCard } from '@/components/contacts/contact-card'
import { ContactForm } from '@/components/contacts/contact-form'
import { useContacts, useCreateContact } from '@/hooks/use-contacts'
import { RELATIONSHIP_TYPES } from '@/lib/constants'
import type { ContactCreate } from '@/types/contact'

export default function ContactsPage() {
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [relationship, setRelationship] = useState('')
  const [showForm, setShowForm] = useState(false)

  const { data, isLoading } = useContacts({ page, per_page: 20, search, relationship: relationship || undefined })
  const createContact = useCreateContact()

  const contacts = data?.data || []
  const meta = data?.meta

  const handleCreate = (formData: ContactCreate) => {
    createContact.mutate(formData, {
      onSuccess: () => setShowForm(false),
    })
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearch(searchInput)
    setPage(1)
  }

  return (
    <PageWrapper
      title="People"
      description="Keep recruiters, referrals, and hiring contacts connected to your search"
      actions={
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-2 rounded-md text-sm font-medium h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90"
          aria-label="Add person"
        >
          <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Add person</span>
        </button>
      }
    >
      {showForm && (
        <div className="rounded-lg border bg-card p-6 mb-6">
          <h3 className="font-semibold mb-4">Add someone to your network</h3>
          <ContactForm
            onSubmit={handleCreate}
            isLoading={createContact.isPending}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search people..."
              className="h-9 rounded-md border border-input bg-background pl-8 pr-3 text-sm w-56"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center rounded-md text-sm font-medium h-9 px-3 border border-input hover:bg-accent"
          >
            Search
          </button>
        </form>

        <select
          value={relationship}
          onChange={(e) => { setRelationship(e.target.value); setPage(1) }}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All Relationships</option>
          {RELATIONSHIP_TYPES.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>

        {(search || relationship) && (
          <button
            onClick={() => { setSearch(''); setSearchInput(''); setRelationship(''); setPage(1) }}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Contact list */}
      {isLoading ? (
        <ListSkeleton count={5} />
      ) : contacts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {contacts.map((contact) => (
              <ContactCard key={contact.id} contact={contact} />
            ))}
          </div>
          {meta && meta.total_pages > 1 && (
            <div className="mt-4">
              <Pagination
                page={page}
                totalPages={meta.total_pages}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      ) : (
        <div className="rounded-lg border bg-card p-8 text-center">
          <Users className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">
            No people saved yet. Add a recruiter, referral, or hiring contact when you start a conversation.
          </p>
        </div>
      )}
    </PageWrapper>
  )
}
