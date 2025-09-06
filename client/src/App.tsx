import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound  from "@/pages/not-found";
import Home from "@/pages/home";
import Explore from "@/pages/explore";
import Chat from "@/pages/chat";
import Wallet from "@/pages/wallet";
import Profile from "@/pages/[username]";
import Quest from "@/pages/quest";
import Creators from "@/pages/creators";
import Upgrade from "@/pages/upgrade";
import Sidebar from "@/components/layout/sidebar";
import MobileNav from "@/components/layout/mobile-nav";
import PaymentPage from "@/components/payment/CryptoPaymentSomnia";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/explore" component={Explore} />
      <Route path="/chat" component={Chat} />
      <Route path="/wallet" component={Wallet} />
      <Route path="/profile" component={Profile} />
      <Route path="/quest" component={Quest} />
      <Route path="/creators" component={Creators} />
      <Route path="/upgrade" component={Upgrade} />
      <Route path="/payment" component={PaymentPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50">
          <Sidebar />
          <MobileNav />
          <div className="lg:pl-72">
            <div className="min-h-screen pb-20 lg:pb-0">
              <Router />
            </div>
          </div>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
