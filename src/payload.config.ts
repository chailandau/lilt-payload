import path from 'path';

import seo from '@payloadcms/plugin-seo';
import dotenv from 'dotenv';
import { buildConfig } from 'payload/config';
import { CollectionConfig, GlobalConfig } from 'payload/types';
import generateBase64 from 'payload-base64-plugin';

import Users from './collections/admin/Users';
import CallToActions from './collections/content/CallToActions';
import CtaTiles from './collections/content/CtaTiles';
import FeatureTiles from './collections/content/FeatureTiles';
import IconTiles from './collections/content/IconTiles';
import Videos from './collections/content/Videos';
import Icons from './collections/media/Icons';
import Images from './collections/media/Images';
import Accordions from './collections/sections/Accordions';
import ConversionPanels from './collections/sections/ConversionPanels';
import FeaturedMedia from './collections/sections/FeaturedMedia';
import FeatureGrids from './collections/sections/FeatureGrids';
import Heroes from './collections/sections/Heroes';
import IconTileGrids from './collections/sections/IconTileGrids';
import Processes from './collections/sections/Processes';
import Specials from './collections/sections/Specials';
import Switchbacks from './collections/sections/Switchbacks';
import TextGrids from './collections/sections/TextGrids';
import TileGrids from './collections/sections/TileGrids';
import BeforeDashboard from './custom/BeforeDashboard';
import { Icon } from './custom/Icon';
import { Logo } from './custom/Logo';
import TriggerBuildButton from './custom/TriggerBuildButton';
import Footer from './globals/Footer';
import Header from './globals/Header';
import Pages from './templates/Pages';
import { createGroup } from './utils/createGroups';
import { triggerBuildHook } from './hooks/triggerBuild';

dotenv.config();

export default buildConfig({
  admin: {
    css: path.resolve(__dirname, './styles/main.scss'),
    meta: {
      favicon: '/assets/favicon.ico',
      titleSuffix: '- LILT Payload',
      ogImage: '/assets/og-image.png'
    },
    components: {
      beforeNavLinks: [TriggerBuildButton],
      graphics: {
        Icon,
        Logo
      },
      beforeDashboard: [BeforeDashboard]
    }
  },
  plugins: [
    generateBase64({ removeAlpha: false }),
  
    seo({
      collections: ['pages' ],
      tabbedUI: true,
      uploadsCollection: 'images',
      generateURL: () => 'https://longislandlasertag.com/',
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      generateTitle: ({ doc }) => `${doc?.title?.value} | Long Island Laser Tag`,
      fields: [
          {
              name: 'noIndex',
              type: 'checkbox',
              admin: {
                  description: 'Disable indexing of this page.'
              }
          }
      ]
  })],
    
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL,
  endpoints: [
    {
      path: '/trigger-build',
      method: 'post',
      handler: async (req, res) => {
        if (!req.user) {
          return res.status(401).json({ error: 'Unauthorized' });
        }

        const requestOrigin = req.headers.origin;
        const payloadServerURL = process.env.PAYLOAD_PUBLIC_SERVER_URL;

        if (
          requestOrigin &&
          payloadServerURL &&
          requestOrigin !== new URL(payloadServerURL).origin
        ) {
          return res.status(403).json({ error: 'Invalid request origin' });
        }

        try {
          await triggerBuildHook();
          return res.status(202).json({ status: 'accepted' });
        } catch {
          console.error('CapRover build trigger failed');
          return res.status(502).json({ error: 'Build request failed' });
        }
      }
    }
  ],
  collections: [
    ...createGroup([Pages], 'Templates') as CollectionConfig[],
    ...createGroup([Accordions, ConversionPanels, FeaturedMedia, FeatureGrids, Heroes, IconTileGrids, Processes, Specials, Switchbacks, TextGrids, TileGrids], 'Sections') as CollectionConfig[],
    ...createGroup([CallToActions, CtaTiles, FeatureTiles, IconTiles], 'Content') as CollectionConfig[],
    ...createGroup([Icons, Images, Videos], 'Media') as CollectionConfig[],
    ...createGroup([Users], 'Admin') as CollectionConfig[],
  ],
  globals: [
    ...createGroup([Header, Footer], 'Global') as GlobalConfig[],
  ],
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },
  graphQL: {
    schemaOutputFile: path.resolve(__dirname, 'payload-schema.graphql'),
  },
  cors: [
    `${process.env.PAYLOAD_PUBLIC_SERVER_URL}`
  ]
});
