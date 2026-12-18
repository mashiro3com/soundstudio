import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { Promo, TOTAL_FRAMES, FPS } from './Promo.jsx';

const Root = () => (
  <Composition
    id="Promo"
    component={Promo}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={1920}
    height={1080}
  />
);

registerRoot(Root);
