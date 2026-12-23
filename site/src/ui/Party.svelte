<script>
  // The main button. Five bits of confetti hide behind it and look out when you come near.
  let { href, children, small = false } = $props();
</script>

<a class="party" class:small {href}><i></i><i></i><i></i><i></i><i></i><span>{@render children()}</span></a>
