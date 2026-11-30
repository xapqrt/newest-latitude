// Real parent reviews only. To add more, paste a new entry here and it appears on the home page.
export interface Review {
  name: string
  detail: string
  text: string
}

export const REVIEWS: Review[] = [
  {
    name: 'Garima S.',
    detail: 'Mum of Arya, 9',
    text: 'Arya came home buzzing about rappelling and rafting. Lookfar Outdoors really helped her come out of her shell.',
  },
  {
    name: 'Bishwadeep',
    detail: 'Dad of Kiran, 8',
    text: 'Warm, structured guides and a 1:3 ratio—Kiran always had the support he needed on his first camp.',
  },
]
