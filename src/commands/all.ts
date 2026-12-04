import deploy from './deploy.ts';
import init from './init.ts';
import initLocal from './init-local.ts';
import open from './open.ts';
import pull from './pull.ts';
import push from './push.ts';
import { C } from './shared.ts';
import versions from './versions.ts';

export default C.tree({
  deploy,
  init,
  'init-local': initLocal,
  open,
  pull,
  push,
  versions,
});
