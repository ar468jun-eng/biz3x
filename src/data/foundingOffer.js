// Founding 25: introductory landing page offer shown on /pricing.
// It hides itself once `endsAt` passes (end of January 2, 2027, US Pacific time).
// If all 25 places are taken before then, set `placesLeft` to false to take it down early.
// Never show a claimed or remaining count here unless it comes from real orders.
export const foundingOffer = {
  name: "Founding 25",
  places: 25,
  placesLeft: true,
  price: "$99",
  regularPrice: "$399",
  hosting: "$49/month",
  endsAt: "2027-01-03T08:00:00Z",
  endsLabel: "January 2, 2027",
  endsDetail: "11:59 PM Pacific, January 2, 2027",
  href: "/business-launch/?utm_source=website&utm_medium=pricing&utm_campaign=founding25",
};

export const isFoundingOfferLive = (now = new Date()) =>
  foundingOffer.placesLeft && now.getTime() < Date.parse(foundingOffer.endsAt);
