import { useEffect } from "react";
import { useFetch } from "@hooks";

import { Topbar } from "@components/Topbar";
import { Footer } from "@components/Footer";

import {
  Hero,
  Features,
  About,
  HowItWorks,
  SeeOnPractice,
  AboutOBI,
  WhoWeAre,
  MeetTheTeam,
  ReadyToSolve,
} from "@feats/landingFeat";

export function LandingPage() {
  const { get } = useFetch();

  useEffect(() => {
    // also "wakes up" the backend server while the user reads the page
    async function runAPI() {
      try {
        const data = await get("/api/hello", { skipLoading: true });
        console.log(data?.message);
      } catch {
        console.warn("Backend indisponível no momento");
      }
    }

    runAPI();
  }, [get]);

  return (
    <>
      <div className="landingpage-bg scrollbar">
        <div className="landingpage-topbar-slot">
          <Topbar collapsed={false} />
        </div>

        <div className="landingpage-body">
          <Hero />
          <Features />
          <About />
          <HowItWorks />
          {/* <SeeOnPractice /> */}
          <AboutOBI />
          {/* <WhoWeAre /> */}
          <MeetTheTeam />
          <ReadyToSolve />
        </div>

        <div className="col-span-full">
          <Footer onlyFooter={false} />
        </div>
      </div>
    </>
  );
}
