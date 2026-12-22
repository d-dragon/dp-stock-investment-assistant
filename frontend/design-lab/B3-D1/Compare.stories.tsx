import type { Meta, StoryObj } from '@storybook/react-vite'
import { W2Shell, type W2State } from '../M002-W2/W2Shell'
const meta={title:'EvidenceDesk/B3-D1/Compare',component:W2Shell,args:{state:'W2e'},argTypes:{state:{control:'select',options:['W2e','W2f','W2g']}},parameters:{layout:'fullscreen',viewport:{options:{'1920':{name:'1920',styles:{width:'1920px',height:'1080px'},type:'desktop'},'1440':{name:'1440',styles:{width:'1440px',height:'768px'},type:'desktop'}}}}} satisfies Meta<typeof W2Shell>
export default meta
type Story=StoryObj<typeof meta>
export const Compare1920:Story={globals:{viewport:{value:'1920',isRotated:false}}}
export const Compare1440:Story={globals:{viewport:{value:'1440',isRotated:false}}}
