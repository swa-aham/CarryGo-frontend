import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight, Package, Route, Star, Truck, UserRound } from 'lucide-react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { useAuth } from '../auth/AuthProvider'
import { Button, EmptyState, ErrorState, Field, PageHeader, SelectField, Spinner, StatusPill, TextAreaField } from '../components/ui'
import { getErrorMessage } from '../lib/api'
import { deliveryService, offerService, packageService, profileService, tripService } from '../lib/services'
import type { Delivery, DeliveryHistory, Offer, PackageRequest, Review, Trip, User } from '../types'

export function DashboardHomePage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reload, setReload] = useState(0)
  const [trips, setTrips] = useState<Trip[]>([])
  const [packages, setPackages] = useState<PackageRequest[]>([])
  const [offers, setOffers] = useState<Offer[]>([])
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  useEffect(() => {
    setLoadError('')
    Promise.all([tripService.mine(), packageService.mine(), offerService.sent(), offerService.received(), deliveryService.mine()])
      .then(([myTrips, myPackages, sent, received, mine]) => {
        setTrips(myTrips); setPackages(myPackages); setOffers([...sent, ...received]); setDeliveries(mine)
      }).catch((error: unknown) => { setLoadError(getErrorMessage(error)); toast.error(getErrorMessage(error)) }).finally(() => setLoading(false))
  }, [reload])
  if (loading) return <Spinner label="Loading your CarryGo overview"/>
  if (loadError) return <ErrorState title="Your overview could not be loaded" description={loadError} onRetry={() => { setLoading(true); setReload((value) => value + 1) }}/>
  const counts = [
    { label: 'My trips', value: trips.length, icon: Route, to: '/dashboard/trips' },
    { label: 'My packages', value: packages.length, icon: Package, to: '/dashboard/packages' },
    { label: 'Offers', value: offers.length, icon: ArrowRight, to: '/dashboard/offers/sent' },
    { label: 'Deliveries', value: deliveries.length, icon: Truck, to: '/dashboard/deliveries' },
  ]
  const recent = [...deliveries.map((item) => ({ kind: 'Delivery', title: `${item.packageRequest.sourceCity} → ${item.packageRequest.destinationCity}`, status: item.status, date: item.updatedAt, to: `/dashboard/deliveries/${item.id}` })), ...offers.map((item) => ({ kind: 'Offer', title: `Offer on package #${item.packageId}`, status: item.status, date: item.createdAt, to: `/dashboard/offers/${item.id}` }))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  return <div><PageHeader eyebrow="Your CarryGo" title={`Welcome back, ${user?.name.split(' ')[0]}`} description="Here's what is happening with your routes and deliveries." action={<Link to="/dashboard/profile" className="flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-bold text-ink"><UserRound size={16}/>Your profile</Link>}/>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{counts.map(({ label, value, icon: Icon, to }) => <Link key={label} to={to} className="rounded-2xl border border-line bg-[#fbfaf7] p-5 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-sm"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-coral-600"><Icon size={19}/></span><p className="mt-5 font-display text-3xl font-semibold text-ink">{value}</p><p className="mt-1 flex items-center justify-between text-sm font-semibold text-ink-muted">{label}<ChevronRight size={16}/></p></Link>)}</div>
    <div className="mt-9 grid gap-8 xl:grid-cols-[1fr_.8fr]"><section><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-semibold text-ink">Recent activity</h2><Link to="/dashboard/deliveries" className="text-xs font-bold text-coral-600">View deliveries</Link></div>{recent.length === 0 ? <EmptyState title="Your CarryGo journey starts here" description="Create a trip or post a package request to get things moving." to="/trips" action="Explore the marketplace"/> : <div className="divide-y divide-line rounded-2xl border border-line">{recent.map((item, index) => <Link key={`${item.kind}-${item.to}-${index}`} to={item.to} className="flex items-center justify-between gap-3 p-4 hover:bg-stone-50"><div><p className="text-[10px] font-bold uppercase tracking-widest text-ink-muted">{item.kind}</p><p className="mt-1 text-sm font-bold text-ink">{item.title}</p><p className="mt-1 text-xs text-ink-muted">{new Date(item.date).toLocaleDateString()}</p></div><StatusPill status={item.status}/></Link>)}</div>}</section>
      <section><h2 className="mb-4 font-display text-xl font-semibold text-ink">Quick actions</h2><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">{[{ title: 'Share a trip', text: 'Make room on a route you are already taking.', to: '/trips/new', icon: Route }, { title: 'Send a package', text: 'Find a traveler heading your way.', to: '/packages/new', icon: Package }].map(({ title, text, to, icon: Icon }) => <Link key={to} to={to} className="flex items-center gap-4 rounded-2xl bg-ink p-5 text-white transition hover:bg-[#292d27]"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-coral-300"><Icon size={20}/></span><span className="min-w-0 flex-1"><strong className="block text-sm">{title}</strong><span className="mt-1 block text-xs text-white/65">{text}</span></span><ArrowRight size={17} className="text-coral-300"/></Link>)}</div></section>
    </div>
  </div>
}

const tripSchema = z.object({
  sourceCity: z.string().trim().min(1, 'Enter a departure city').max(100),
  destinationCity: z.string().trim().min(1, 'Enter a destination').max(100),
  departureDate: z.string().min(1, 'Choose a departure date'),
  availableWeightKg: z.coerce.number().positive('Capacity must be greater than zero'),
  description: z.string().max(5000).optional(),
})
type TripValues = z.infer<typeof tripSchema>

const packageSchema = z.object({
  sourceCity: z.string().trim().min(1, 'Enter an origin city').max(100),
  destinationCity: z.string().trim().min(1, 'Enter a destination').max(100),
  description: z.string().trim().min(1, 'Describe your package').max(5000),
  weightKg: z.coerce.number().positive('Weight must be greater than zero'),
  budget: z.coerce.number().nonnegative('Budget cannot be negative'),
  deliveryDeadline: z.string().min(1, 'Choose a delivery deadline'),
})
type PackageValues = z.infer<typeof packageSchema>

export function TripFormPage() {
  const { id } = useParams()
  const tripId = id ? Number(id) : null
  const navigate = useNavigate()
  const [loading, setLoading] = useState(Boolean(tripId))
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<z.input<typeof tripSchema>, unknown, TripValues>({ resolver: zodResolver(tripSchema) })
  useEffect(() => {
    if (!tripId) return
    tripService.get(tripId).then((trip) => reset({ sourceCity: trip.sourceCity, destinationCity: trip.destinationCity, departureDate: trip.departureDate, availableWeightKg: trip.availableWeightKg, description: trip.description ?? '' })).catch((error: unknown) => toast.error(getErrorMessage(error))).finally(() => setLoading(false))
  }, [tripId, reset])
  async function submit(values: TripValues) {
    try { const saved = tripId ? await tripService.update(tripId, values) : await tripService.create(values); toast.success(tripId ? 'Trip updated' : 'Trip published'); navigate(`/trips/${saved.id}`) }
    catch (error) { toast.error(getErrorMessage(error)) }
  }
  if (loading) return <Spinner label="Loading trip"/>
  return <><PageHeader eyebrow="Traveler" title={tripId ? 'Edit your trip' : 'Share your route'} description="Tell senders where you're headed and how much room you have."/><form onSubmit={handleSubmit(submit)} className="mx-auto grid max-w-2xl gap-5">
    <div className="grid gap-5 sm:grid-cols-2"><Field label="From" placeholder="Origin city" {...register('sourceCity')} error={errors.sourceCity?.message}/><Field label="To" placeholder="Destination city" {...register('destinationCity')} error={errors.destinationCity?.message}/></div>
    <div className="grid gap-5 sm:grid-cols-2"><Field label="Departure date" type="date" min={new Date().toISOString().slice(0, 10)} {...register('departureDate')} error={errors.departureDate?.message}/><Field label="Available capacity (kg)" type="number" min="0.01" step="0.01" {...register('availableWeightKg')} error={errors.availableWeightKg?.message}/></div>
    <TextAreaField label="Trip details (optional)" rows={5} placeholder="Share useful details about your route or timing." {...register('description')} error={errors.description?.message}/>
    <div className="flex flex-wrap gap-3"><Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : tripId ? 'Save changes' : 'Publish trip'}</Button><Button type="button" variant="ghost" onClick={() => navigate(-1)}>Cancel</Button></div>
  </form></>
}

export function PackageFormPage() {
  const { id } = useParams()
  const packageId = id ? Number(id) : null
  const navigate = useNavigate()
  const [loading, setLoading] = useState(Boolean(packageId))
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<z.input<typeof packageSchema>, unknown, PackageValues>({ resolver: zodResolver(packageSchema) })
  useEffect(() => {
    if (!packageId) return
    packageService.get(packageId).then((request) => reset({ sourceCity: request.sourceCity, destinationCity: request.destinationCity, description: request.description, weightKg: request.weightKg, budget: request.budget, deliveryDeadline: request.deliveryDeadline })).catch((error: unknown) => toast.error(getErrorMessage(error))).finally(() => setLoading(false))
  }, [packageId, reset])
  async function submit(values: PackageValues) {
    try { const saved = packageId ? await packageService.update(packageId, values) : await packageService.create(values); toast.success(packageId ? 'Package request updated' : 'Package request published'); navigate(`/packages/${saved.id}`) }
    catch (error) { toast.error(getErrorMessage(error)) }
  }
  if (loading) return <Spinner label="Loading package request"/>
  return <><PageHeader eyebrow="Sender" title={packageId ? 'Edit package request' : 'Send a package'} description="Share the route, timing and package details so a traveler can help."/><form onSubmit={handleSubmit(submit)} className="mx-auto grid max-w-2xl gap-5">
    <div className="grid gap-5 sm:grid-cols-2"><Field label="From" placeholder="Origin city" {...register('sourceCity')} error={errors.sourceCity?.message}/><Field label="To" placeholder="Destination city" {...register('destinationCity')} error={errors.destinationCity?.message}/></div>
    <div className="grid gap-5 sm:grid-cols-2"><Field label="Delivery deadline" type="date" min={new Date().toISOString().slice(0, 10)} {...register('deliveryDeadline')} error={errors.deliveryDeadline?.message}/><Field label="Package weight (kg)" type="number" min="0.01" step="0.01" {...register('weightKg')} error={errors.weightKg?.message}/></div>
    <Field label="Your budget (₹)" type="number" min="0" step="0.01" {...register('budget')} error={errors.budget?.message}/>
    <TextAreaField label="Package description" rows={5} placeholder="What are you sending? Include dimensions or handling details." {...register('description')} error={errors.description?.message}/>
    <div className="flex flex-wrap gap-3"><Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : packageId ? 'Save changes' : 'Publish request'}</Button><Button type="button" variant="ghost" onClick={() => navigate(-1)}>Cancel</Button></div>
  </form></>
}

export function MyListingsPage({ kind }: { kind: 'trips' | 'packages' }) {
  const [items, setItems] = useState<(Trip | PackageRequest)[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reload, setReload] = useState(0)
  useEffect(() => {
    setLoadError('')
    const request = kind === 'trips' ? tripService.mine() : packageService.mine()
    request.then((results) => setItems(results)).catch((error: unknown) => { setLoadError(getErrorMessage(error)); toast.error(getErrorMessage(error)) }).finally(() => setLoading(false))
  }, [kind, reload])
  const isTrip = kind === 'trips'
  if (loading) return <Spinner label={`Loading your ${kind}`}/>
  if (loadError) return <ErrorState title={`Your ${kind} could not be loaded`} description={loadError} onRetry={() => { setLoading(true); setReload((value) => value + 1) }}/>
  return <><PageHeader eyebrow="Your marketplace" title={isTrip ? 'My trips' : 'My packages'} description={isTrip ? 'Manage routes you have shared with the CarryGo community.' : 'Track package requests you have posted.'} action={<Link to={isTrip ? '/trips/new' : '/packages/new'}><Button>{isTrip ? 'Create a trip' : 'Send a package'}</Button></Link>}/>
    {items.length === 0 ? <EmptyState title={isTrip ? 'No trips shared yet' : 'No package requests yet'} description={isTrip ? 'Add a route and let senders know you have room.' : 'Post a package request to find a traveler going your way.'} to={isTrip ? '/trips/new' : '/packages/new'} action={isTrip ? 'Share a trip' : 'Create a request'}/> :
      <div className="grid gap-3">{items.map((item) => <Link key={item.id} to={isTrip ? `/trips/${item.id}` : `/packages/${item.id}`} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line p-5 transition hover:bg-stone-50"><div><div className="flex flex-wrap items-center gap-2"><h2 className="font-display text-lg font-semibold text-ink">{item.sourceCity} <span className="text-coral-500">→</span> {item.destinationCity}</h2><StatusPill status={item.status}/></div><p className="mt-2 text-xs text-ink-muted">{isTrip ? `Departing ${(item as Trip).departureDate} · ${(item as Trip).availableWeightKg} kg available` : `Deliver by ${(item as PackageRequest).deliveryDeadline} · ${(item as PackageRequest).weightKg} kg · ₹${(item as PackageRequest).budget}`}</p></div><ChevronRight size={18} className="text-ink-muted"/></Link>)}</div>}
  </>
}

export function OffersPage({ box }: { box: 'sent' | 'received' }) {
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reload, setReload] = useState(0)
  useEffect(() => {
    setLoadError('');
    (box === 'sent' ? offerService.sent() : offerService.received()).then(setOffers).catch((error: unknown) => { setLoadError(getErrorMessage(error)); toast.error(getErrorMessage(error)) }).finally(() => setLoading(false))
  }, [box, reload])
  async function withdraw(offer: Offer) {
    if (!window.confirm('Withdraw this pending offer?')) return
    try { const updated = await offerService.withdraw(offer.id); setOffers((current) => current.map((item) => item.id === updated.id ? updated : item)); toast.success('Offer withdrawn') }
    catch (error) { toast.error(getErrorMessage(error)) }
  }
  if (loading) return <Spinner label="Loading offers"/>
  if (loadError) return <ErrorState title="Offers could not be loaded" description={loadError} onRetry={() => { setLoading(true); setReload((value) => value + 1) }}/>
  return <><PageHeader eyebrow="Offers" title={box === 'sent' ? 'Offers you sent' : 'Offers received'} description={box === 'sent' ? 'Keep track of your offers to package senders.' : 'Review and respond to offers from travelers.'}/>
    {offers.length === 0 ? <EmptyState title={box === 'sent' ? 'No sent offers' : 'No offers to review'} description={box === 'sent' ? 'Find a package request that fits a trip and send an offer.' : 'Offers will appear here when travelers respond to your requests.'} to={box === 'sent' ? '/packages' : '/dashboard/packages'} action={box === 'sent' ? 'Explore packages' : 'View my packages'}/> :
      <div className="grid gap-3 md:grid-cols-2">{offers.map((offer) => <div key={offer.id} className="rounded-2xl border border-line p-5"><div className="flex items-start justify-between"><div><Link to={`/dashboard/offers/${offer.id}`} className="font-bold text-ink hover:text-coral-600">Offer #{offer.id}</Link><p className="mt-1 text-xs text-ink-muted">Package #{offer.packageId} · Trip #{offer.tripId}</p></div><StatusPill status={offer.status}/></div><div className="mt-4 flex items-center justify-between"><p className="font-display text-2xl font-semibold text-ink">₹{offer.proposedPrice.toLocaleString()}</p>{box === 'sent' && offer.status === 'PENDING' && <Button variant="ghost" onClick={() => void withdraw(offer)}>Withdraw</Button>}</div><p className="mt-1 text-xs text-ink-muted">{new Date(offer.createdAt).toLocaleString()}</p>{offer.message && <p className="mt-3 text-sm text-ink-muted">{offer.message}</p>}{box === 'received' && offer.status === 'PENDING' && <ReceiveOfferActions offer={offer} onUpdate={(updated) => setOffers((current) => current.map((item) => item.id === updated.id ? updated : item))}/>}</div>)}</div>}
  </>
}

function ReceiveOfferActions({ offer, onUpdate }: { offer: Offer; onUpdate: (offer: Offer) => void }) {
  const [busy, setBusy] = useState(false)
  async function action(type: 'accept' | 'reject') {
    if (!window.confirm(`${type === 'accept' ? 'Accept' : 'Reject'} this offer?`)) return
    setBusy(true)
    try { onUpdate(type === 'accept' ? await offerService.accept(offer.id) : await offerService.reject(offer.id)); toast.success(`Offer ${type === 'accept' ? 'accepted' : 'rejected'}`) }
    catch (error) { toast.error(getErrorMessage(error)) }
    finally { setBusy(false) }
  }
  return <div className="mt-4 flex gap-2"><Button disabled={busy} onClick={() => void action('accept')}><Check size={15}/>Accept</Button><Button variant="secondary" disabled={busy} onClick={() => void action('reject')}>Decline</Button></div>
}

export function OfferDetailsPage() {
  const { id } = useParams()
  const [offer, setOffer] = useState<Offer | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  useEffect(() => {
    if (!id || !Number.isInteger(Number(id))) {
      setLoading(false)
      return
    }
    offerService.get(Number(id)).then(setOffer).catch((error: unknown) => { setLoadError(getErrorMessage(error)); toast.error(getErrorMessage(error)) }).finally(() => setLoading(false))
  }, [id])
  if (loading) return <Spinner label="Loading offer"/>
  if (loadError) return <ErrorState title="Offer could not be loaded" description={loadError}/>
  if (!offer) return <EmptyState title="Offer unavailable" description="This offer may have been removed." to="/dashboard/offers/sent" action="Back to offers"/>
  return <><PageHeader eyebrow="Offer details" title={`Offer #${offer.id}`} description={`Submitted ${new Date(offer.createdAt).toLocaleString()}`}/><div className="max-w-xl rounded-2xl border border-line p-6"><div className="flex items-center justify-between"><p className="font-display text-3xl font-semibold">₹{offer.proposedPrice.toLocaleString()}</p><StatusPill status={offer.status}/></div><p className="mt-5 text-sm text-ink-muted">Traveler <Link to={`/profiles/${offer.traveler.id}`} className="font-bold text-ink">{offer.traveler.name}</Link></p><p className="mt-2 text-sm text-ink-muted">Package #{offer.packageId} · Trip #{offer.tripId}</p>{offer.message && <p className="mt-5 rounded-xl bg-[#f7f4ee] p-4 text-sm leading-6 text-ink">{offer.message}</p>}<Link className="mt-6 inline-flex text-sm font-bold text-coral-600" to={`/packages/${offer.packageId}`}>View package request <ArrowRight size={15} className="ml-1"/></Link></div></>
}

const statusTransitions = [
  { status: 'PICKED_UP', label: 'Package picked up', role: 'TRAVELER' },
  { status: 'IN_TRANSIT', label: 'Package in transit', role: 'TRAVELER' },
  { status: 'DELIVERED', label: 'Confirm delivery', role: 'SENDER' },
] as const

export function DeliveriesPage() {
  const { id } = useParams()
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [delivery, setDelivery] = useState<Delivery | null>(null)
  const [history, setHistory] = useState<DeliveryHistory[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [rating, setRating] = useState('5')
  const [comment, setComment] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [busy, setBusy] = useState(false)
  const { user } = useAuth()
  useEffect(() => {
    setLoadError('')
    setLoading(true)
    if (!id) {
      deliveryService.mine().then(setDeliveries).catch((error: unknown) => { setLoadError(getErrorMessage(error)); toast.error(getErrorMessage(error)) }).finally(() => setLoading(false))
      return
    }
    const deliveryId = Number(id)
    Promise.all([deliveryService.get(deliveryId), deliveryService.history(deliveryId), deliveryService.reviews(deliveryId)])
      .then(([details, events, existingReviews]) => { setDelivery(details); setHistory(events); setReviews(existingReviews) })
      .catch((error: unknown) => { setLoadError(getErrorMessage(error)); toast.error(getErrorMessage(error)) }).finally(() => setLoading(false))
  }, [id])
  async function updateStatus(status: string) {
    if (!delivery) return
    setBusy(true)
    try { const updated = await deliveryService.updateStatus(delivery.id, status, notes); setDelivery(updated); setHistory(updated.history); setNotes(''); toast.success('Delivery progress updated') }
    catch (error) { toast.error(getErrorMessage(error)) }
    finally { setBusy(false) }
  }
  async function review() {
    if (!delivery) return
    setBusy(true)
    try { const saved = await deliveryService.review(delivery.id, { rating: Number(rating), comment }); setReviews((current) => [...current, saved]); toast.success('Review submitted') }
    catch (error) { toast.error(getErrorMessage(error)) }
    finally { setBusy(false) }
  }
  if (loading) return <Spinner label="Loading deliveries"/>
  if (loadError) return <ErrorState title="Delivery information could not be loaded" description={loadError}/>
  if (!id) return <><PageHeader eyebrow="Your CarryGo" title="My deliveries" description="Follow active handoffs and revisit completed deliveries."/>
    {deliveries.length === 0 ? <EmptyState title="No deliveries yet" description="Once an offer is accepted, the delivery will appear here." to="/trips" action="Explore trips"/> : <div className="grid gap-3">{deliveries.map((item) => <Link key={item.id} to={`/dashboard/deliveries/${item.id}`} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line p-5 hover:bg-stone-50"><div><p className="font-display text-lg font-semibold text-ink">{item.packageRequest.sourceCity} <span className="text-coral-500">→</span> {item.packageRequest.destinationCity}</p><p className="mt-1 text-xs text-ink-muted">Delivery #{item.id} · Updated {new Date(item.updatedAt).toLocaleDateString()}</p></div><div className="flex items-center gap-3"><StatusPill status={item.status}/><ChevronRight size={17}/></div></Link>)}</div>}
  </>
  if (!delivery) return <EmptyState title="Delivery unavailable" description="This delivery may have been removed." to="/dashboard/deliveries" action="Back to deliveries"/>
  const isSender = user?.id === delivery.packageRequest.sender.id
  const existingReview = reviews.some((reviewItem) => reviewItem.reviewer.id === user?.id)
  const nextStatus = statusTransitions.find((step) => (step.status === 'PICKED_UP' && delivery.status === 'ACCEPTED') || (step.status === 'IN_TRANSIT' && delivery.status === 'PICKED_UP') || (step.status === 'DELIVERED' && delivery.status === 'IN_TRANSIT'))
  const canAdvance = nextStatus && ((nextStatus.role === 'SENDER' && isSender) || (nextStatus.role === 'TRAVELER' && !isSender))
  return <><Link to="/dashboard/deliveries" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-ink-muted">← All deliveries</Link><PageHeader eyebrow={`Delivery #${delivery.id}`} title={`${delivery.packageRequest.sourceCity} → ${delivery.packageRequest.destinationCity}`} description="Track each step of the handoff."/>
    <div className="grid gap-8 xl:grid-cols-[1fr_.8fr]"><section><div className="rounded-2xl border border-line p-5"><div className="flex items-center justify-between"><p className="font-bold text-ink">Delivery status</p><StatusPill status={delivery.status}/></div><div className="mt-5 grid gap-4">{history.map((event) => <div key={event.id} className="flex gap-3"><span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><Check size={15}/></span><div><p className="text-sm font-bold text-ink">{event.status.replaceAll('_', ' ')}</p><p className="mt-1 text-xs text-ink-muted">{event.updatedByName} · {new Date(event.createdAt).toLocaleString()}</p>{event.notes && <p className="mt-1 text-sm text-ink-muted">{event.notes}</p>}</div></div>)}</div></div>
      {canAdvance && <div className="mt-4 rounded-2xl bg-[#f7f4ee] p-5"><p className="font-bold text-ink">{nextStatus.label}</p><p className="mt-1 text-xs text-ink-muted">Only the {nextStatus.role === 'SENDER' ? 'sender' : 'traveler'} can make this update.</p><div className="mt-4 grid gap-3"><TextAreaField label="Progress note (optional)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)}/><Button disabled={busy} onClick={() => void updateStatus(nextStatus.status)}>{busy ? 'Updating…' : nextStatus.label}</Button></div></div>}
    </section><aside><div className="rounded-2xl border border-line p-5"><p className="font-bold text-ink">People in this delivery</p><div className="mt-4 grid gap-4"><Person name={delivery.packageRequest.sender.name} label="Sender" id={delivery.packageRequest.sender.id}/><Person name={delivery.trip.traveler.name} label="Traveler" id={delivery.trip.traveler.id}/></div><Link to={`/packages/${delivery.packageId}`} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-coral-600">Package details <ArrowRight size={15}/></Link></div>
      {delivery.status === 'DELIVERED' && <div className="mt-4 rounded-2xl border border-line p-5"><p className="font-bold text-ink">Your review</p>{existingReview ? <p className="mt-3 text-sm text-emerald-700">Thanks for sharing your feedback.</p> : <div className="mt-4 grid gap-3"><SelectField label="Rating" value={rating} onChange={(e) => setRating(e.target.value)}>{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}</SelectField><TextAreaField label="Comment (optional)" rows={3} value={comment} onChange={(e) => setComment(e.target.value)}/><Button disabled={busy} onClick={() => void review()}><Star size={15}/>Submit review</Button></div>}</div>}
    </aside></div>
  </>
}

function Person({ name, label, id }: { name: string; label: string; id: number }) {
  return <Link to={`/profiles/${id}`} className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f7f4ee] text-coral-600"><UserRound size={18}/></span><span><span className="block text-[10px] font-bold uppercase tracking-widest text-ink-muted">{label}</span><span className="mt-0.5 block text-sm font-semibold text-ink">{name}</span></span></Link>
}

export function ProfilePage({ publicProfile = false }: { publicProfile?: boolean }) {
  const { id } = useParams()
  const { user, refreshUser } = useAuth()
  const profileId = publicProfile ? Number(id) : user?.id
  const [profile, setProfile] = useState<User | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', profileImageUrl: '' })
  useEffect(() => {
    if (!profileId || !Number.isInteger(profileId)) {
      setLoading(false)
      return
    }
    setLoadError('')
    const profileRequest = publicProfile ? profileService.get(profileId) : profileService.me()
    Promise.all([profileRequest, profileService.reviews(profileId)])
      .then(([details, ratings]) => { setProfile(details); setReviews(ratings); setForm({ name: details.name, email: details.email, phone: details.phone ?? '', profileImageUrl: details.profileImageUrl ?? '' }) })
      .catch((error: unknown) => { setLoadError(getErrorMessage(error)); toast.error(getErrorMessage(error)) }).finally(() => setLoading(false))
  }, [profileId])
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try { const updated = await profileService.update({ name: form.name, email: form.email || undefined, phone: form.phone || undefined, profileImageUrl: form.profileImageUrl || undefined }); setProfile(updated); await refreshUser(); setEditing(false); toast.success('Profile updated') }
    catch (error) { toast.error(getErrorMessage(error)) }
    finally { setSaving(false) }
  }
  if (loading) return <Spinner label="Loading profile"/>
  if (loadError) return <ErrorState title="Profile could not be loaded" description={loadError}/>
  if (!profile) return <EmptyState title="Profile unavailable" description="This profile could not be loaded." to="/" action="Back to CarryGo"/>
  return <><PageHeader eyebrow={publicProfile ? 'Community profile' : 'Your account'} title={publicProfile ? profile.name : 'Profile & settings'} description={publicProfile ? 'A little more about the person behind this CarryGo profile.' : 'Keep your contact details and profile information up to date.'}/>
    <div className="grid gap-8 lg:grid-cols-[.7fr_1.3fr]"><section className="h-fit rounded-2xl border border-line p-6 text-center"><div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#f7f4ee] text-ink-muted">{profile.profileImageUrl ? <img src={profile.profileImageUrl} alt={profile.name} className="h-full w-full object-cover"/> : <UserRound size={36}/>}</div><h2 className="mt-4 font-display text-2xl font-semibold text-ink">{profile.name}</h2><p className="mt-1 text-xs text-ink-muted">{profile.roles.map((role) => role.toLowerCase()).join(' · ')}</p><div className="mt-5 flex items-center justify-center gap-2 text-sm font-bold text-ink"><Star size={17} className="fill-amber-400 text-amber-400"/>{profile.averageRating === null ? 'No reviews yet' : `${profile.averageRating.toFixed(1)} / 5`}<span className="font-normal text-ink-muted">({profile.reviewCount})</span></div>{!publicProfile && !editing && <Button className="mt-6 w-full" variant="secondary" onClick={() => setEditing(true)}>Edit profile</Button>}</section>
      <section>{editing ? <form onSubmit={save} className="grid gap-4 rounded-2xl border border-line p-6"><h2 className="font-display text-xl font-semibold text-ink">Update your details</h2><Field label="Name" required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/><Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/><Field label="Phone" maxLength={20} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}/><Field label="Profile image URL" type="url" maxLength={2048} value={form.profileImageUrl} onChange={(e) => setForm({ ...form, profileImageUrl: e.target.value })}/><div className="flex gap-2"><Button disabled={saving} type="submit">{saving ? 'Saving…' : 'Save profile'}</Button><Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button></div></form> : <div className="rounded-2xl border border-line p-6"><h2 className="font-display text-xl font-semibold text-ink">About</h2><p className="mt-4 text-sm text-ink-muted">{profile.email}</p>{profile.phone && <p className="mt-2 text-sm text-ink-muted">{profile.phone}</p>}<p className="mt-2 text-xs text-ink-muted">Member since {new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p></div>}
        <div className="mt-6"><h2 className="mb-4 font-display text-xl font-semibold text-ink">Reviews <span className="text-sm font-normal text-ink-muted">({reviews.length})</span></h2>{reviews.length === 0 ? <EmptyState title="No reviews yet" description="Reviews from completed deliveries will appear here."/> : <div className="grid gap-3">{reviews.map((review) => <article key={review.id} className="rounded-2xl border border-line p-5"><div className="flex items-center justify-between"><Link to={`/profiles/${review.reviewer.id}`} className="text-sm font-bold text-ink">{review.reviewer.name}</Link><span className="flex items-center gap-1 text-sm font-bold text-ink"><Star size={14} className="fill-amber-400 text-amber-400"/>{review.rating}/5</span></div>{review.comment && <p className="mt-3 text-sm leading-6 text-ink-muted">{review.comment}</p>}<p className="mt-3 text-[11px] text-ink-muted">{new Date(review.createdAt).toLocaleDateString()}</p></article>)}</div>}</div>
      </section>
    </div>
  </>
}
