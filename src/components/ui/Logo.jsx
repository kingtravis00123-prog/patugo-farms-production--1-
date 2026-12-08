import { cn } from '@/lib/utils'

/**
 * variant "light": white-background logo (primary). Use on light sections; multiply blend removes the white box.
 * variant "dark": black-background logo. Use on dark green sections; lighten blend removes the black box.
 */
export default function Logo({ variant = 'light', className, alt = 'Patugo Farms Ltd logo' }) {
  const dark = variant === 'dark'
  return (
    <img
      src={dark ? '/logos/patugo-black.jpg' : '/logos/patugo-white.jpg'}
      alt={alt}
      width="512" height="512"
      className={cn('select-none object-contain', dark ? 'mix-blend-lighten' : 'mix-blend-multiply', className)}
      draggable="false"
    />
  )
}
