# Response handling

The fixture forwards status and body only. It does not preserve redirect headers or cookies. This lets a unit test check status handling without accidentally following a network destination.
