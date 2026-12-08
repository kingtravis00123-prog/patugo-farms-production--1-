import { cn } from '@/lib/utils'
/** Aceternity-style spotlight beam. Place inside a relative, overflow-hidden parent. */
export default function Spotlight({ className, fill = '#8ccb5e' }) {
  return (
    <svg className={cn('pointer-events-none absolute z-0 h-[169%] w-[138%] lg:w-[84%] opacity-0 animate-[spot_2s_ease_.75s_1_forwards]', className)}
      xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3787 2842" fill="none" aria-hidden="true">
      <g filter="url(#sp)"><ellipse cx="1924.71" cy="273.501" rx="1924.71" ry="273.501" transform="matrix(-0.822377 -0.568943 -0.568943 0.822377 3631.88 2291.09)" fill={fill} fillOpacity="0.21" /></g>
      <defs><filter id="sp" x="0.86" y="0.84" width="3785.16" height="2840.26" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="151" /></filter></defs>
      <style>{`@keyframes spot{0%{opacity:0;transform:translate(-72%,-62%) scale(.5)}100%{opacity:1;transform:translate(-50%,-40%) scale(1)}}`}</style>
    </svg>
  )
}
