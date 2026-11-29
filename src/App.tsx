import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './auth/AuthProvider'
import { DashboardLayout } from './components/Layout'

const DashboardHomePage = lazy(() => import('./pages/DashboardPages').then((module) => ({ default: module.DashboardHomePage })))
const DeliveriesPage = lazy(() => import('./pages/DashboardPages').then((module) => ({ default: module.DeliveriesPage })))
const MyListingsPage = lazy(() => import('./pages/DashboardPages').then((module) => ({ default: module.MyListingsPage })))
const OfferDetailsPage = lazy(() => import('./pages/DashboardPages').then((module) => ({ default: module.OfferDetailsPage })))
const OffersPage = lazy(() => import('./pages/DashboardPages').then((module) => ({ default: module.OffersPage })))
const PackageFormPage = lazy(() => import('./pages/DashboardPages').then((module) => ({ default: module.PackageFormPage })))
const ProfilePage = lazy(() => import('./pages/DashboardPages').then((module) => ({ default: module.ProfilePage })))
const TripFormPage = lazy(() => import('./pages/DashboardPages').then((module) => ({ default: module.TripFormPage })))
const LoginPage = lazy(() => import('./pages/AuthPages').then((module) => ({ default: module.LoginPage })))
const RegisterPage = lazy(() => import('./pages/AuthPages').then((module) => ({ default: module.RegisterPage })))
const LandingPage = lazy(() => import('./pages/LandingPage'))
const MarketplacePage = lazy(() => import('./pages/MarketplacePage'))
const PackageDetailsPage = lazy(() => import('./pages/ListingDetailsPage').then((module) => ({ default: module.PackageDetailsPage })))
const TripDetailsPage = lazy(() => import('./pages/ListingDetailsPage').then((module) => ({ default: module.TripDetailsPage })))

function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="flex min-h-[50vh] items-center justify-center text-sm font-medium text-ink-muted">Restoring your CarryGo session…</div>
  return user ? <Outlet/> : <Navigate to="/login" replace state={{ from: location }}/>
}

function GuestRoute() {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex min-h-[50vh] items-center justify-center text-sm font-medium text-ink-muted">Restoring your CarryGo session…</div>
  return user ? <Navigate to="/dashboard" replace/> : <Outlet/>
}

export default function App() {
  return <Suspense fallback={<div className="flex min-h-[50vh] items-center justify-center bg-canvas text-sm font-medium text-ink-muted">Loading CarryGo…</div>}><Routes>
    <Route path="/" element={<LandingPage/>}/>
    <Route path="/trips" element={<MarketplacePage mode="trips"/>}/>
    <Route path="/packages" element={<MarketplacePage mode="packages"/>}/>
    <Route path="/trips/:id" element={<TripDetailsPage/>}/>
    <Route path="/packages/:id" element={<PackageDetailsPage/>}/>
    <Route path="/profiles/:id" element={<ProfilePage publicProfile/>}/>
    <Route element={<GuestRoute/>}>
      <Route path="/login" element={<LoginPage/>}/>
      <Route path="/register" element={<RegisterPage/>}/>
    </Route>
    <Route element={<ProtectedRoute/>}>
      <Route path="/trips/new" element={<DashboardLayout/>}><Route index element={<TripFormPage/>}/></Route>
      <Route path="/trips/:id/edit" element={<DashboardLayout/>}><Route index element={<TripFormPage/>}/></Route>
      <Route path="/packages/new" element={<DashboardLayout/>}><Route index element={<PackageFormPage/>}/></Route>
      <Route path="/packages/:id/edit" element={<DashboardLayout/>}><Route index element={<PackageFormPage/>}/></Route>
      <Route path="/dashboard" element={<DashboardLayout/>}>
        <Route index element={<DashboardHomePage/>}/>
        <Route path="trips" element={<MyListingsPage kind="trips"/>}/>
        <Route path="packages" element={<MyListingsPage kind="packages"/>}/>
        <Route path="offers/sent" element={<OffersPage box="sent"/>}/>
        <Route path="offers/received" element={<OffersPage box="received"/>}/>
        <Route path="offers/:id" element={<OfferDetailsPage/>}/>
        <Route path="deliveries" element={<DeliveriesPage/>}/>
        <Route path="deliveries/:id" element={<DeliveriesPage/>}/>
        <Route path="profile" element={<ProfilePage/>}/>
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></Suspense>
}
