import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import { ThemeProvider } from '@/components/theme-provider'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { Toaster } from '@/components/ui/sonner'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { Header } from '@/components/layout/Header'

import Overview from '@/pages/Overview'
import Applications from '@/pages/Applications'
import Analytics from '@/pages/Analytics'
import ATSSkills from '@/pages/ATSSkills'
import Followups from '@/pages/Followups'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: true,
      refetchOnMount: 'always',
    },
  },
})

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="job-tracker-theme">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
              <Header />
              <main className="flex-1 space-y-6 p-4 md:p-6">
                <Routes>
                  <Route path="/" element={<Overview />} />
                  <Route path="/applications" element={<Applications />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/ats" element={<ATSSkills />} />
                  <Route path="/followups" element={<Followups />} />
                </Routes>
              </main>
            </SidebarInset>
          </SidebarProvider>
        </BrowserRouter>
        <Toaster />
      </QueryClientProvider>
    </ThemeProvider>
  )
}

export default App
