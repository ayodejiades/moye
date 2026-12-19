import {test} from "node:test";
import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {AdultAccess} from "../components/adult-access.tsx";
for (const [initial,label] of [["signin","Sign in with Google"],["signup","Sign up with Google"]]) {
  test(label+" is a labelled inactive preview in the offline build",()=>{
    const html=renderToStaticMarkup(createElement(AdultAccess,{initial}));
    assert.ok(html.includes(label));
    assert.ok(html.includes("Preview only"));
    assert.match(html,/<button[^>]+disabled/);
    assert.doesNotMatch(html,/script|accounts\.google|supabase\.co/);
  });
}
