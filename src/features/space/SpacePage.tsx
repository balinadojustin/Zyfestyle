import { useState } from 'react'
import { PageHeader, Tabs } from '../../components/ui'
import { Memories } from './Memories'
import { Notes } from './Notes'
import { Fun } from './Fun'

const VIEWS = { Memories, Notes, Fun }

export default function SpacePage() {
  const [tab, setTab] = useState('Memories')
  const View = VIEWS[tab as keyof typeof VIEWS]
  return (<><PageHeader title="Our Space" sub="Just for the two of us" /><Tabs tabs={Object.keys(VIEWS)} value={tab} onChange={setTab} /><View /></>)
}
