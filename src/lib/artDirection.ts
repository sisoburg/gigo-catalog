import type { CategoryId } from './categories'

/** Which photos go where. Values are media ids from the database, picked by
 *  eye: `cover` is the quiet, simple shot of the piece, `hover` the bold one it
 *  turns into. Anything missing here (a new piece, a deleted photo) falls back
 *  to the cover chosen in /admin and the next photo in the piece's gallery. */
export const PIECE_ART: Record<string, { cover: string; hover?: string }> = {
  'tamara-large-earrings': { cover: '7d8f4cd9-f6c1-4cb6-b9f4-f3b24cd105f5', hover: 'f9074bbc-81ba-44e7-88c5-1ac99081d044' },
  'chevron-gemstone-ring': { cover: 'de19c261-9480-4f59-893c-e8e0d7f09d0f', hover: '8192f2da-e17e-4db8-b189-babe96db22ce' },
  chaya: { cover: '3496e29e-dd20-4f7f-85ab-35534072bba2', hover: '64784300-0f78-4b29-9131-bb7d71009be5' },
  hadasa: { cover: '93d76b05-f9fd-4dc7-88ff-d65a453a4fef', hover: 'a4967c07-af24-4046-ac83-54d0f1594f73' },
  'green-stone-choker': { cover: 'daa912ad-c21b-4c92-b298-f0823d103182', hover: 'ad4cfa07-19a6-478a-8937-390d1c3af4ae' },
  'signet-ring-liza': { cover: '7757bfdb-6141-4673-9b72-fa5bdfde7bc4', hover: '9d21515c-e4c1-4a4b-a32c-a548c1b6a678' },
  'bat-sheva': { cover: '1b082198-f99f-4afd-a8b9-97eee28626d5', hover: 'fbdb3699-5926-4d2a-8d45-2ea65c42f988' },
  'ribbed-earrings-red': { cover: 'ca366aee-82de-4bc9-b13d-685c7e85a810', hover: '8adccddd-ea78-4c12-af92-47b6125c072a' },
  'gemstone-dome-ring': { cover: '273f70bb-7a20-4903-bbd1-728068b2aa22', hover: '199bc832-890d-4985-854e-8f61af385552' },
  liya: { cover: '3354beee-fb26-48ab-9e98-ded9252ce6c8', hover: 'cf4a5b24-ea9f-48f5-8039-3b773632bac1' },
  'cutout-flower-ring': { cover: '5d78588e-e58a-4e7b-9e4f-0be18983824a', hover: '7f9a9c3e-eede-4544-b7ff-86f86bb3ca81' },
  'party-earings': { cover: 'ba598717-e1bd-498a-9502-1f6002d7e829', hover: '69905500-efa6-42b1-be55-9119b2af16c9' },
  'silver-ball-necklace': { cover: '9e90c74e-3962-49ae-9a1e-4a3ccab7b9b6', hover: '96ef4d24-2699-42b4-99d0-49407db394fb' },
  'gal-ring-with-citrine': { cover: '1f51fc6a-3fd9-486a-a8cc-6cf0bb66ad34', hover: '58552907-99fe-4d21-8806-ef073387ef69' },
  'disc-pendant-necklace': { cover: '94d36031-494c-4390-b27e-4ff6e5acb930', hover: 'd56ef43a-9add-4afc-b8fe-fbfe4b217e26' },
  carry: { cover: '0ef3cdb0-0848-432d-81d5-2039da3b1a42', hover: 'c63476be-7164-452a-86d2-d11bcabc1811' },
  'tamara-leather-necklace': { cover: '3a3e085b-924d-4a49-930d-0904d2fe45a0', hover: '0ecada1a-3fb8-48ec-bada-1e740a3432cf' },
  aryeh: { cover: 'c7de4085-9d44-4e6b-a0e4-afd94513df7b', hover: '5b021273-cdba-4f9b-9441-6774046f0aed' },
  'ball-hoop-earrings': { cover: 'e521bff0-ff1f-4f49-988b-bda3c9cc4d90', hover: '6bcb9e3e-2fac-43ee-b028-0ba8e29ccc3e' },
  'liza-gold-signet': { cover: 'f9c4b1c7-85c1-4f74-b728-6207b9056452', hover: 'd13c876d-a933-4cb3-a98c-6677e0ca01fe' },
  'carry-gold-necklace': { cover: 'caf6924b-c835-4019-b0e4-53559a56e7df', hover: '09918ec1-d9e2-4691-a322-49287a563f4e' },
}

/** The big opening portrait on the home page. */
export const HOME_LEAD = '7f9a9c3e-eede-4544-b7ff-86f86bb3ca81'

/** Home page category frames: the resting photo, and the one behind it. */
export const CATEGORY_ART: Record<CategoryId, { cover: string; hover: string }> = {
  rings: { cover: 'f208f99f-4a44-4b49-a3f8-c1698a51f976', hover: '64784300-0f78-4b29-9131-bb7d71009be5' },
  necklaces: { cover: 'ad4cfa07-19a6-478a-8937-390d1c3af4ae', hover: 'cf4a5b24-ea9f-48f5-8039-3b773632bac1' },
  earrings: { cover: 'f9074bbc-81ba-44e7-88c5-1ac99081d044', hover: '8adccddd-ea78-4c12-af92-47b6125c072a' },
  fine: { cover: 'f9c4b1c7-85c1-4f74-b728-6207b9056452', hover: 'd13c876d-a933-4cb3-a98c-6677e0ca01fe' },
}
