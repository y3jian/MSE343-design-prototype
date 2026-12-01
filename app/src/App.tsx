import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { StoreProvider, useStore } from './state/store';
import { CodeSent, EmailVerified, Login, ProfileSetup, SignUp, VerifyCode } from './pages/Auth';
import { Home } from './pages/Home';
import { SearchEmpty, SearchResults } from './pages/Search';
import { CompanionProfile, ExtraTripDetails, QuebecJoined, QuebecTrip } from './pages/TripDetails';
import { MyTripsConfirmed, MyTripsDeclined, MyTripsInterested, MyTripsOrganizing } from './pages/MyTrips';
import { Discover, FullTrip, Polls, Reviews, WaitlistJoined } from './pages/Discover';
import { CreateTrip } from './pages/CreateTrip';
import { CloseTrip, ConfirmTrip, EditTrip, ManageTrip } from './pages/Organizer';
import { LaurentiansChat, Messages, Notifications } from './pages/Messages';

/** Scroll to top on every screen change, like a Figma prototype frame transition. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** /reset clears all prototype variables and returns to the starting frame. */
function Reset() {
  const { reset } = useStore();
  const navigate = useNavigate();
  useEffect(() => {
    reset();
    navigate('/login', { replace: true });
  }, [reset, navigate]);
  return null;
}

export default function App() {
  return (
    <StoreProvider>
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
          <Route path="/search/empty" element={<SearchEmpty />} />
          <Route path="/trips/quebec-city" element={<QuebecTrip />} />
          <Route path="/trips/quebec-city/confirmed" element={<QuebecTrip />} />
          <Route path="/trips/quebec-city/joined" element={<QuebecJoined />} />
          <Route path="/trips/laurentians-day" element={<ExtraTripDetails slug="laurentians-day" />} />
          <Route path="/trips/mont-saint-hilaire" element={<ExtraTripDetails slug="mont-saint-hilaire" />} />
          <Route path="/companion/amelie" element={<CompanionProfile />} />
          <Route path="/create" element={<Navigate to="/create/destination" replace />} />
          <Route path="/create/:step" element={<CreateTrip />} />

          {/* Discover */}
          <Route path="/discover" element={<Discover />} />
          <Route path="/trips/full" element={<FullTrip />} />
          <Route path="/trips/full/waitlist" element={<WaitlistJoined />} />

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
          <Route path="/messages/laurentians" element={<LaurentiansChat />} />
          <Route path="/polls" element={<Polls />} />
          <Route path="/notifications" element={<Notifications />} />

          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
