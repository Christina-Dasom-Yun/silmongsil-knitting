// 색연필 소품 그림
import ball from '../assets/doodles/ball.png';
import needles from '../assets/doodles/needles.png';
import hook from '../assets/doodles/hook.png';
import darning from '../assets/doodles/darning.png';
import scissors from '../assets/doodles/scissors.png';
import buttons from '../assets/doodles/buttons.png';
import mittens from '../assets/doodles/mittens.png';
import swatch from '../assets/doodles/swatch.png';

export const doodles = { ball, needles, hook, darning, scissors, buttons, mittens, swatch };

const ORDER = [ball, mittens, buttons, hook, swatch, scissors, needles, darning];

// 순서 번호마다 그림을 하나씩 돌아가며 배정
export const doodleAt = (index) => ORDER[Math.max(0, index) % ORDER.length];
