const unsplashImage = (id: string, width: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const GROCERY_IMAGES = {
  vegetables: unsplashImage("photo-1542838132-92c53300491e", 1200),
  rice: unsplashImage("photo-1586201375761-83865001e31c", 900),
  lentils: unsplashImage("photo-1515543904379-3d757afe72e4", 900),
  fish: unsplashImage("photo-1519708227418-c8fd9a32b7a2", 900),
  fruit: unsplashImage("photo-1610832958506-aa56368176cf", 900),
  eggs: unsplashImage("photo-1518569656558-1f25e69d93d7", 900),
  bakery: unsplashImage("photo-1509440159596-0249088772ff", 900),
  chicken: unsplashImage("photo-1604503468506-a8da13d82791", 900),
  milk: unsplashImage("photo-1550583724-b2692b85b150", 900),
  oil: unsplashImage("photo-1474979266404-7eaacbcd87c5", 900),
} as const;
