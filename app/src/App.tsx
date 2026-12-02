import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { StoreProvider, useStore } from './state/store';
import { ToastProvider } from './components/Toast';
import { CodeSent, EmailVerified, Login, ProfileSetup, SignUp, VerifyCode } from './pages/Auth';
import { Home } from './pages/Home';
import { SearchResults } from './pages/Search';
import { PersonProfile, TripJoined, TripPage } from './pages/TripDetails';
import { MyTripsConfirmed, MyTripsDeclined, MyTripsInterested, MyTripsOrganizing } from './pages/MyTrips';
import { Discover, Polls, Reviews } from './pages/Discover';
import { FEED_KEY } from './pages/Feed';
import { CreateTrip } from './pages/CreateTrip';
import { CloseTrip, ConfirmTrip, EditTrip, ManageTrip } from './pages/Organizer';
import { Messages, Notifications } from './pages/Messages';

/** Scroll to top on every screen change, like a Figma prototype frame transition. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** /reset clears all prototype state and returns to the starting frame. */
function Reset() {
  const { reset } = useStore();
  const navigate = useNavigate();
  useEffect(() => {
    reset();
    sessionStorage.removeItem(FEED_KEY);
    navigate('/login', { replace: true });
  }, [reset, navigate]);
  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <ToastProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/reset" element={<Reset />} />

            {/* Onboarding */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/signup/code-sent" element={<CodeSent />} />
            <Route path="/signup/verify" element={<VerifyCode />} />
            <Route path="/signup/verified" element={<EmailVerified />} />
            <Route path="/profile-setup" element={<ProfileSetup />} />

            {/* Find trips */}
            <Route path="/home" element={<Home />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/trips/:id" element={<TripPage />} />
            <Route path="/trips/:id/joined" element={<TripJoined />} />
            <Route path="/people/:id" element={<PersonProfile />} />
            <Route path="/create" element={<Navigate to="/create/destination" replace />} />
            <Route path="/create/:step" element={<CreateTrip />} />

            {/* Discover */}
            <Route path="/discover" element={<Discover />} />

            {/* My trips */}
            <Route path="/my-trips" element={<MyTripsConfirmed />} />
            <Route path="/my-trips/interested" element={<MyTripsInterested />} />
            <Route path="/my-trips/organizing" element={<MyTripsOrganizing />} />
            <Route path="/my-trips/declined" element={<MyTripsDeclined />} />
            <Route path="/organizer/laurentians" element={<ManageTrip />} />
            <Route path="/organizer/laurentians/edit" element={<EditTrip />} />
            <Route path="/organizer/laurentians/confirm" element={<ConfirmTrip />} />
            <Route path="/organizer/laurentians/close" element={<CloseTrip />} />
            <Route path="/reviews" element={<Reviews />} />

            {/* Messages & notifications */}
            <Route path="/messages" element={<Messages />} />
            <Route path="/messages/:id" element={<Messages />} />
            <Route path="/polls" element={<Polls />} />
            <Route path="/notifications" element={<Notifications />} />

            {/* Old prototype URLs */}
            <Route path="/search/empty" element={<Navigate to="/search?q=Gasp%C3%A9&budget=120" replace />} />
            <Route path="/trips/quebec-city/confirmed" element={<Navigate to="/trips/quebec-city" replace />} />
            <Route path="/trips/full" element={<Navigate to="/trips/mont-tremblant" replace />} />
            <Route path="/trips/full/waitlist" element={<Navigate to="/trips/mont-tremblant" replace />} />
            <Route path="/companion/amelie" element={<Navigate to="/people/amelie" replace />} />
            <Route path="/messages/laurentians" element={<Navigate to="/messages/laurentians-cabin" replace />} />

            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </StoreProvider>
  );
}
