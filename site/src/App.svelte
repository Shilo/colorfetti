<script>
  import { getLocale, t } from 'whisper-i18n/svelte';
  import logo from '../../public/brand/horizontal-light.svg';
  import logoDark from '../../public/brand/horizontal.svg';
  import Finale from './scenes/Finale.svelte';
  import Footer from './scenes/Footer.svelte';
  import Frames from './scenes/Frames.svelte';
  import Hero from './scenes/Hero.svelte';
  import OneBit from './scenes/OneBit.svelte';
  import Postcards from './scenes/Postcards.svelte';
  import Row from './scenes/Row.svelte';
  import TheApp from './scenes/TheApp.svelte';
  import Icon from './ui/Icon.svelte';
  import LanguageSheet from './ui/LanguageSheet.svelte';
  import { lights, switchLights } from './ui/lights.svelte.js';
  import Party from './ui/Party.svelte';

  // The app is one folder up, wherever both are served.
  const APP = '../';
  let past = $state(false); // the first button has scrolled away
  let there = $state(false); // the big button at the end is in view, and can be used
  $effect(() => {
    getLocale();
    document.title = t('meta.title');
    document.querySelector('meta[name=description]').content = t('meta.description');
  });
  $effect(() => {
    const first = document.querySelector('.hero .party');
    const bar = document.querySelector('.bar').offsetHeight; // under it, the button is gone too
    const watch = new IntersectionObserver(([entry]) => { past = !entry.isIntersecting && entry.boundingClientRect.top < bar; }, { rootMargin: `-${bar}px 0px 0px` });
    const end = new IntersectionObserver(([entry]) => { there = entry.intersectionRatio >= .35; }, { rootMargin: `-${bar}px 0px 0px`, threshold: [0, .35] });
    watch.observe(first); end.observe(document.querySelector('.pool'));
    return () => { watch.disconnect(); end.disconnect(); };
  });
</script>

<a class="skip" href="#main">{t('nav.skip')}</a>
<header class="bar">
  <a class="home" href="#top" aria-label={t('nav.home')}><img src={lights.dark ? logoDark : logo} width="162" height="30" alt="Colorfetti" /></a>
  <a class="bar-button" href="https://github.com/Shilo/colorfetti" aria-label="GitHub" title="GitHub"><Icon name="github" /></a>
  <LanguageSheet />
  <button class="bar-button lights" aria-label={lights.dark ? t('nav.lightsOn') : t('nav.lightsOff')} title={lights.dark ? t('nav.lightsOn') : t('nav.lightsOff')} onclick={switchLights}><Icon name={lights.dark ? 'sun' : 'moon'} /></button>
  <div class="bar-open"><Party href={APP} small>{t('nav.open')}</Party></div>
</header>
<main id="main" tabindex="-1">
  <Hero app={APP} />
  <Row back guests={['skeleton', 'octopus', 'duck', 'boombox', 'flamingo', 'crab']} />
  <Postcards />
  <Row back start={2} guests={['skeleton', 'flamingo', 'boombox', 'crab', 'octopus', 'duck']} />
  <Frames />
  <OneBit />
  <TheApp />
  <Finale app={APP} />
</main>
<Footer app={APP} />
<div class="dock" class:show={past && !there} inert={!past || there}><Party href={APP}>{t('nav.open')}</Party></div>
