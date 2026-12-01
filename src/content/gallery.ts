import { photos } from "./photos";
import type { Photo } from "./types";

/**
 * Photo sets used across inner pages (mosaics and strips). Hero and card photos
 * live with their page's content; this file holds the extra community imagery.
 */
export const gallery = {
  /** About: life in the community. One large + four. */
  about: [photos.crewLineup, photos.goldenGate, photos.boardByTheWater, photos.sponsorWall, photos.forestGroup],
  /** Events page strip between upcoming and archive. */
  events: [
    photos.redVenueTalk,
    photos.audienceSteps,
    photos.boostHerBrunch,
    photos.femaleFounderEvening,
    photos.outdoorCrowd,
    photos.eventStand,
    photos.journeyTeeAudience,
    photos.breakfastPrep,
    photos.boostHerPanel,
    photos.redHallCrowd,
    photos.networkingGuests,
    photos.demoDayTalk,
  ],
  /** Get involved: the people who run Boost. One large + four. */
  involved: [photos.teamBlackHoodies, photos.breakfastPrep, photos.boostHerHosts, photos.eventSelfie, photos.boostSignToast],
  /** Alumni: winners and Demo Day. */
  alumni: [photos.journeyWinner2025, photos.journeyWinner, photos.demoDayGroup, photos.communityHero, photos.pitchCallToAction, photos.sponsorWall, photos.demoDayAudience, photos.founderPitch],
  /** Contact page. One large + two. */
  contact: [photos.redLightDuo, photos.boostSignToast, photos.eventStand],
  /** Page header stacks (PageHero): the first photo is the print in front. Keep them 3:2. */
  heroes: {
    programs: [photos.journeyTeeAudience, photos.demoDayAudience, photos.journeyWorkshop],
    contact: [photos.crewBoostBanner, photos.crewLineup, photos.sponsorWall],
    events: [photos.seatedAudience, photos.audienceSteps, photos.demoDayAudience],
    boosther: [photos.boostHerCelebration, photos.boostHerBrunch, photos.boostHerPanel],
    alumni: [photos.journeyWinner, photos.demoDayGroup, photos.pitchCallToAction],
    involved: [photos.boostBar, photos.eventStand, photos.goldenGate],
  },
  /** Program pages: three photos each, shown after the program details. */
  programs: {
    "startup-journey": [photos.demoDayGroup, photos.journeyWinner2025, photos.journeyWorkshop],
    "startup-marathon": [photos.programsTalk, photos.audienceSteps, photos.eventStand],
    omahomma: [photos.sponsorWall, photos.eventSelfie, photos.breakfastPrep],
    "poc-grant": [photos.demoDayTalk, photos.founderPitch, photos.pitchOnStage],
  } as Record<string, readonly Photo[]>,
  /** 404. */
  notFound: photos.eventSelfie,
};
