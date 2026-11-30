import * as Sentry from '@sentry/vue';
import App from '@/App.vue';
import posthogPlugin from '@/plugins/vue/posthog';
import firebasePlugin from '@/plugins/vue/firebase';
// import Vue3RouterPrefetch from 'vue3-router-prefetch';
import axios from 'axios';
import {
  // createApp,
  createVaporApp,
  nextTick,
  // defineCustomElement,
  defineVaporCustomElement,
  vaporInteropPlugin
} from 'vue';
import { createHead } from '@unhead/vue/client';
import {
  createRouter,
  createWebHistory,
  RouterLink,
  RouterView,
  type RouteLocationNormalized,
  type RouteLocationRaw,
  type RouteRecordRaw
} from 'vue-router';
import { VueQueryPlugin } from '@tanstack/vue-query';
import { routes as generatedRoutes } from 'vue-router/auto-routes';
import { setupLayouts } from 'virtual:meta-layouts';
// import { useTimeoutFn, useEventListener } from '@vueuse/core';
import { EditorView } from '@codemirror/view';
import { config } from 'md-editor-v3';
import { initializeAccount, accountStore } from '@/state/AccountStore';
import {
  completeAuthorizationInPlace,
  deliverAuthorizationCallback,
  hasAuthorizationCallbackParams,
  rememberAuthorizationTarget,
  setAuthorizationRouter
} from '@/services/authorizationPopup';
import { initializeProjects, projectStore } from '@/state/ProjectStore';
import { installAppUpdates } from '@/services/appUpdate';
import type { MobilePresentation } from '@/router-meta';
import { DESKTOP_MEDIA_QUERY } from '@/constants/Breakpoints';

// // @ts-expect-error No types available.
// import VueVirtualScroller from 'vue-virtual-scroller';

// import VueClickAway from 'vue3-click-away';
// import VWave from 'v-wave';
import vSelect from 'vue-select';
import { VueDatePicker } from '@vuepic/vue-datepicker';
import MultiColorSquare from '@/components/MultiColorSquare.vue';
import { ApiError } from '@/classes/api-error';
import './styles/main.css';
// import 'vue-virtual-scroller/dist/vue-virtual-scroller.css';

// console.log(process.env);

// The sign-in popup returns to our own origin. All it has to do is hand the
// result to the window that opened it, so the app never boots there.
const isAuthorizationCallbackWindow = deliverAuthorizationCallback();

const addRouteGuard = (
  routes: RouteRecordRaw[],
  guard: (
    to: RouteLocationNormalized,
    from: RouteLocationNormalized
  ) => boolean | RouteLocationRaw
): RouteRecordRaw[] => {
  return routes.map((route) => {
    const guardedRoute: RouteRecordRaw = {
      ...route,
      beforeEnter: [
        ...(Array.isArray(route.beforeEnter)
          ? route.beforeEnter
          : route.beforeEnter
            ? [route.beforeEnter]
            : []),
        guard as any
      ]
    };
    if (route.children) {
      guardedRoute.children = addRouteGuard(route.children, guard);
    }
    return guardedRoute;
  });
};

const desktopQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);

const initialIsDesktop = desktopQuery.matches;

// const initialIsMobile = !initialIsDesktop;

const removeUnlayoutedRoutes = (
  routes: RouteRecordRaw[],
  isDesktop: boolean
): RouteRecordRaw[] => {
  return routes.map((route) => {
    let processedRoute = { ...route };

    if (processedRoute.children && processedRoute.children.length > 0) {
      processedRoute.children = removeUnlayoutedRoutes(
        processedRoute.children,
        isDesktop
      );
    }

    if (isDesktop && !processedRoute.meta?.['layout']) {
      processedRoute = {
        ...processedRoute
        // component:
      };
    }

    return processedRoute;
  });
};

const removeLayoutsRecursively = (
  routes: RouteRecordRaw[],
  isDesktop: boolean
): RouteRecordRaw[] => {
  return routes.map((route) => {
    const processedRoute = { ...route };

    if (processedRoute.children && processedRoute.children.length > 0) {
      processedRoute.children = removeLayoutsRecursively(
        processedRoute.children,
        isDesktop
      );
    }

    if (!isDesktop && processedRoute.meta?.['layout']) {
      processedRoute.meta = {
        ...processedRoute.meta,
        layout: false
      };
    }

    return processedRoute;
  });
};

const annotateAccess = (
  routes: RouteRecordRaw[],
  parentPath = ''
): RouteRecordRaw[] =>
  routes.map((route) => {
    const fullPath = route.path.startsWith('/')
      ? route.path
      : `${parentPath}/${route.path}`.replace(/\/+/g, '/');
    const admin = fullPath === '/sprava' || fullPath.startsWith('/sprava/');
    const authenticated =
      admin ||
      fullPath === '/mapa/nahrat' ||
      fullPath === '/ucet/muj-ucet' ||
      fullPath.startsWith('/ucet/sprava/') ||
      /^\/mapa\/nahravka\/[^/]+\/(upravit|upravit-dialekt|smazat)$/.test(
        fullPath
      );
    const workspaceRoutes = [
      '/mapa/nahrat',
      '/ucet/sprava/osobni-udaje',
      '/ucet/sprava/moje-nahravky',
      '/sprava/oznameni',
      '/sprava/potvrzeni-dialektu',
      '/sprava/vsechny-nahravky',
      '/sprava/uzivatele'
    ];
    const dialogRoutes = [
      '/aplikace',
      '/vitejte',
      '/ucet/zapomenute-heslo',
      '/ucet/obnova-hesla',
      '/ucet/email-overen',
      '/ucet/email-neoveren',
      '/ucet/sprava/smazat'
    ];
    const isEditorWorkspace =
      fullPath.includes('/upravit-dialekt') ||
      fullPath.includes('/informace/prispevky/novy') ||
      fullPath.includes('/informace/kategorie/nova') ||
      /\/informace\/(prispevky|kategorie)\/[^/]+\/upravit$/.test(fullPath);
    const mobilePresentation: MobilePresentation =
      workspaceRoutes.includes(fullPath) || isEditorWorkspace
        ? 'workspace'
        : dialogRoutes.includes(fullPath) || fullPath.endsWith('/smazat')
          ? 'dialog'
          : 'sheet';

    const processedRoute = {
      ...route,
      meta: {
        ...route.meta,
        authenticated,
        admin,
        mobilePresentation
      }
    } as RouteRecordRaw;
    if (route.children) {
      processedRoute.children = annotateAccess(route.children, fullPath);
    }
    return processedRoute;
  });

const welcomeGuard = (
  to: RouteLocationNormalized,
  _from: RouteLocationNormalized
): boolean | RouteLocationRaw => {
  // console.log('meta', to);

  if (!localStorage.getItem('FirstLaunch') && !to.meta?.['landing-bypass']) {
    localStorage.setItem('FirstLaunch', 'false');
    return {
      path: '/vitejte',
      query: {
        // ...to.query,
        from: encodeURIComponent(to.fullPath)
      }
      // hash: to.hash
    };
  }

  return true;
};

const serverGuard = (
  to: RouteLocationNormalized,
  _from: RouteLocationNormalized
): boolean | RouteLocationRaw => {
  // console.log(to.path);

  if (to.path.startsWith('/__')) {
    window.location.pathname = to.path;
    return false;
  }

  return true;
};

// const authGuard = (to: RouteRecordRaw, _from: RouteRecordRaw): boolean | RouteLocationRaw => {
//   const user = accountStore.user;

//   if (to.meta?.auth && !user) {
//     return {
//       name: `${to.name}`,
//       params: to.params,
//       query: to.query
//     }
//   }

//   if (!to.meta?.auth
//       && user
//       && (to.name as string).includes('|auth|')
//   ) {
//     return {
//       name: (to.name as string).replace(/-guest$/, ''),
//       params: to.params,
//       query: to.query
//     }
//   }

//   return true
// }

let routes: RouteRecordRaw[];
routes = generatedRoutes as RouteRecordRaw[];
// routes = removeUnlayoutedRoutes(routes, initialIsDesktop);
routes = removeLayoutsRecursively(routes, initialIsDesktop);
routes = setupLayouts(routes) as RouteRecordRaw[];
routes = annotateAccess(routes);

routes = addRouteGuard(routes, serverGuard);

routes = addRouteGuard(routes, welcomeGuard);

// console.log(routes)

const app = createVaporApp(App as any);
app.use(vaporInteropPlugin);

const head = createHead();
app.use(head);

const router = createRouter({
  // history: createTreeHistory(),
  history: createWebHistory(),
  routes: routes,

  scrollBehavior(_to, _from, _savedPosition) {
    const scrollableContainers = document.querySelectorAll(
      'aside.side > div, aside.popup > div, aside.small_popup > div, aside.center > div'
    );

    scrollableContainers.forEach((container) => {
      if (container) {
        container.scrollTop = 0;
      }
    });

    // Reset window scroll position as well
    return { top: 0, left: 0, behavior: 'smooth' };
  }
});

setAuthorizationRouter(router);

// Registered before the other guards so a pending update can turn the
// navigation into a full page load before anything else runs.
if (!isAuthorizationCallbackWindow) installAppUpdates(router);

router.beforeEach(async (to) => {
  await accountInitialization;

  if (to.meta['authenticated'] && !accountStore.user) {
    // There is no sign-in page to send them to any more. Remember where they
    // were going so the popup can finish the trip once they sign in.
    rememberAuthorizationTarget(to.fullPath);
    return { path: '/' };
  }
  // Administration screens are gated on the project token's permission claims,
  // the same ones the API's [RequirePermission] filters check.
  if (to.meta['admin'] && !accountStore.canAdminister) {
    return { path: '/' };
  }

  return true;
});

const reducedMotionQuery = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
);
let allowViewTransitions = !reducedMotionQuery.matches;
reducedMotionQuery.addEventListener('change', (event) => {
  allowViewTransitions = !event.matches;
});

// The new snapshot of a view transition is taken once its update callback
// settles, so that callback must not settle before the new page is in the DOM.
// Starting the transition in beforeResolve means the route's lazy chunks are
// already loaded; the callback then lets the navigation commit and waits for
// Vue to render it. Calling next() from a beforeEach inside the callback (the
// old approach) settled it immediately, so on a slow chunk load the browser
// animated the old page into itself and Safari kept showing that stale frame.
const VIEW_TRANSITION_UPDATE_TIMEOUT = 1000;

if (document.startViewTransition) {
  let isViewTransitioning = false;

  router.beforeResolve((to, from) => {
    if (
      !allowViewTransitions ||
      isViewTransitioning ||
      !from.name ||
      to.fullPath === from.fullPath
    ) {
      return true;
    }

    return new Promise<boolean>((allowNavigation) => {
      let finishUpdate!: () => void;
      const updated = new Promise<void>((resolve) => {
        finishUpdate = resolve;
      });
      // A later guard can still cancel or redirect the navigation, and the
      // browser must never be left holding a frozen frame.
      const fallback = window.setTimeout(() => {
        allowNavigation(true);
        finishUpdate();
      }, VIEW_TRANSITION_UPDATE_TIMEOUT);
      const stopListening = router.afterEach(() => {
        stopListening();
        void nextTick().then(finishUpdate);
      });
      const cleanUp = () => {
        isViewTransitioning = false;
        window.clearTimeout(fallback);
        stopListening();
      };

      try {
        isViewTransitioning = true;
        const transition = document.startViewTransition!(() => {
          allowNavigation(true);
          return updated;
        });
        transition.finished.finally(cleanUp);
      } catch {
        cleanUp();
        finishUpdate();
        allowNavigation(true);
      }
    });
  });
}

const sentryConfig = {
  app: app,
  integrations: [Sentry.browserTracingIntegration({ router })]
};

if (import.meta.env.MODE === 'production') {
  app.use(posthogPlugin);

  Sentry.init({
    ...sentryConfig,
    dsn: 'https://e3caec48db03fc752eb60fcccceb5d7e@o4508834111291392.ingest.de.sentry.io/4509010454970448'
  });
}

if (import.meta.env.MODE === 'staging') {
  Sentry.init({
    ...sentryConfig,
    dsn: 'https://02fdb339d395fe6066c7d0d5b5d4d4d8@o4508834111291392.ingest.de.sentry.io/4509155946266704'
  });
}

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    throw new ApiError(
      error.code,
      error.response?.status,
      error.response?.data
    );
  }
);

const accountInitialization = isAuthorizationCallbackWindow
  ? Promise.resolve()
  : initializeProjects().then(() =>
      projectStore.current ? initializeAccount() : undefined
    );

// Directive definition
// const autoScrollbar = {
//   mounted(el: HTMLElement) {
//     el.setAttribute('data-auto-scrollbar', '');

//     const { start: hideScrollbar } = useTimeoutFn(() => {
//       el.classList.remove('scrolling');
//     }, 800);

//     useEventListener(
//       el,
//       'scroll',
//       () => {
//         el.classList.add('scrolling');
//         hideScrollbar();
//       },
//       { passive: true }
//     );
//   }
// };

config({
  codeMirrorExtensions(extensions) {
    return [
      ...extensions,
      {
        type: 'lineWrapping',
        extension: EditorView.lineWrapping
      }
    ];
  }
});

// vue-router 5.4 skips registering RouterLink/RouterView when app.vapor is set,
// leaving <router-view> unresolved (blank page). Most layouts and pages are
// VDOM components relying on the VDOM versions (e.g. v-slot="{ Component }"),
// so register those globally; Vapor components use them through interop.
app.component('RouterLink', RouterLink);
app.component('RouterView', RouterView);
app.use(firebasePlugin);
app.use(VueQueryPlugin);
// app.use(Vue3RouterPrefetch as any, { type: 'hover', name: 'RouterLink' });
// app.use(VWave, {
//   duration: 0.1
// });
// app.use(VueClickAway);
// app.use(VueVirtualScroller);

app.component('VSelect', vSelect as any);
app.component('VueDatePicker', VueDatePicker);
// app.directive('auto-scrollbar', autoScrollbar);

customElements.define(
  'multi-color-square',
  defineVaporCustomElement(MultiColorSquare, { shadowRoot: false })
);

if (!isAuthorizationCallbackWindow) {
  await accountInitialization;

  // iOS signs in by redirecting this tab. Resolve that callback before the
  // router is installed so its initial navigation never sees the route-less
  // callback URL.
  if (hasAuthorizationCallbackParams()) {
    await completeAuthorizationInPlace();
  }

  app.use(router);
  app.mount('#app');
}
