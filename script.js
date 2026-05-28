const { Scene, Star, Particles, Position, Circle, Math: M, Color, RadialGradient, Arc, Button } = Pencil;

const spotsChance = 0.8;
const ringChance = 0.5;
const athmosphereChance = 0.1;
const moonChance = 0.2;

const _ = undefined;

const scene = new Scene(_, {
  fill: "#08001C",
});

const stackableChance = (max, chance) => Math.floor(max * M.random() ** (1 / Math.tan(chance * Math.PI / 2)))

const getPlanet = (position, isMoon = false) => {
  const space = Math.min(scene.width, scene.height);
  const size = [space * 0.1, space * 0.3];
  const radius = M.random(...size) * (isMoon ? 0.1 : 1);
  const fill = new Color(0.5, 0, 0).hue(M.random());
  const planet = new Circle(position, radius, {
    fill,
  });
  
  if (M.random() < athmosphereChance && !isMoon) {
    const stroke = fill.clone();
    stroke.alpha = 0.3;
    planet.setOptions({
      stroke,
      strokeWidth: radius * M.random(0.05, 0.15),
    })
  }
  
  const lighting = new Circle(_, radius, {
    fill: new RadialGradient([-radius * 0.4, -radius * 0.3], radius * 2, {
      0.5: "rgba(0, 0, 0, 0)",
      0.6: "rgba(0, 0, 0, 0.8)",
    }),
  });
  
  if (M.random() < spotsChance) {
    const spot = new Circle(_, radius * 0.3, {
      fill: "#000",
      opacity: 0.15,
      clip: lighting,
    });
    const spots = new Particles(_, spot, Math.floor(M.random(10, 40)), () => ({
      position: new Position(M.random(radius)).rotate(M.random()),
      scale: M.random(0.2, 1),
    }));
    planet.add(spots);
  }
  
  planet.add(lighting);
  
  const nbRings = stackableChance(2.99, ringChance);
  console.log(nbRings);
  for (let i = 0; i < nbRings; ++i) {
    const ringOptions = {
      rotation: M.random(-0.25, 0.25),
      stroke: new Color(0.9, 0.6, 0.6).hue(M.random()),
      strokeWidth: M.random(radius * 0.3),
      opacity: 0.6,
      cap: "butt",
    };
    const ringSize = M.random(1.1, 2.5);
    const ring = new Arc(_, radius * ringSize, radius * ringSize / 2, 1/4, 3/4, ringOptions);
    const underRing = new Arc(_, ring.width, ring.height, 3/4, 1/4, {
      ...ringOptions,
      zIndex: -1,
    });
    const ringShadow = new Arc(_, ring.width, ring.height, 1/4, 3/4, {
      ...ringOptions,
      stroke: "#000",
      clip: lighting,
      origin: new Position(ring.width - radius - ringOptions.strokeWidth).rotate(-ringOptions.rotation),
      zIndex: 0,
    })
    planet.add(underRing, ringShadow, ring);
  }
  
  if (!isMoon) {
    const nbMoon = stackableChance(3.99, moonChance);
    for (let i = 0; i < nbMoon; ++i) {
      const distance = new Position(M.random(radius * 0.5, radius * 1.5)).rotate(M.random());
      const moon = getPlanet(distance, true);
      planet.add(moon);
    }
  }
  
  return planet;
};

const star = new Star(_, 4, 4, 0.2, {
  fill: "#fff",
});
const nbStars = Math.floor(scene.width * scene.height / 2000);
const stars = new Particles(_, star, nbStars, () => ({
  position: scene.getRandomPosition(),
  scale: M.random(),
}));

let planet = getPlanet(scene.center);

const button = new Button([scene.width - 100, scene.height / 2], {
    value: "Next",
});
button
  .on("click", () => {
    scene
      .remove(planet);
    planet = getPlanet(scene.center);
    scene
      .add(planet)
      .render();
  })

scene
  .add(stars, planet, button)
  .render();