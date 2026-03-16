import React from 'react'
import { Composition } from 'remotion'
import { ClipComposition } from '../components/captions/ClipComposition'
import type { CaptionCompositionProps } from '../app/lib/caption-types'

// Cast to any to satisfy Remotion's LooseComponentType constraint
// while keeping our props typed internally.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TypedComposition = ClipComposition as any

export const RemotionRoot: React.FC = () => (
  <Composition
    id="ClipComposition"
    component={TypedComposition}
    durationInFrames={1350}
    fps={30}
    width={1280}
    height={720}
    defaultProps={{ src: '', words: [], fps: 30, captionStyle: undefined } as unknown as Record<string, unknown>}
  />
)
