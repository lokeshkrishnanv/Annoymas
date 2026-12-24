import { useEffect, useRef } from 'react';
import { HeroTree, type TreeHandle } from '../../art/props';
import { Sleigh } from '../../art/characters';
import type { HomeStageArt } from './HomeStage';

/* The real props and characters for the stage's art slots (the view ships stand-ins). */

function TreeArt({ dancing, blink }: { dancing: boolean; blink: boolean }) {
  const ref = useRef<TreeHandle>(null);
  useEffect(() => {
    if (dancing || blink) ref.current?.dance();
  }, [dancing, blink]);
  return <HeroTree ref={ref} size="100%" lights className="hm-tree" />;
}

export const HOME_ART: HomeStageArt = {
  tree: (s) => <TreeArt dancing={s.dancing} blink={s.blink} />,
  sleigh: <Sleigh variant="rod" size={110} animate />,
};
