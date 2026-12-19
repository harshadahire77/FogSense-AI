

import Hero from '../components/home/Hero'
import RiskDemo from '../components/home/RiskDemo'
import Features from '../components/home/Features'
import HowItWorks from '../components/home/HowItWorks'
import Technology from '../components/home/Technology'
import CallToAction from '../components/home/CallToAction'
import Footer from '../components/layout/Footer'

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <RiskDemo />
        <Features />
        <HowItWorks />
        <Technology />
        <CallToAction />
      </main>

      <Footer />
    </>
  )
}
