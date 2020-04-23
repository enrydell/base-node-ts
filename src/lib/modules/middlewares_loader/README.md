# Middlewares

This module exposes a function that automatically loads all middlewares placed inside `app/middlewares` and return an array containing them.

The middlewares just needs to accept a Request and Response params and return a Promise.