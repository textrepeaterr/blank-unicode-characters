from invisible import find_invisible, clean, looks_blank

assert [x["code_point"] for x in find_invisible("pass​word")] == ["U+200B"]
assert find_invisible("pass​word")[0]["index"] == 4
assert clean("pass​word") == "password"
assert clean("10 000") == "10 000"
assert clean("﻿hello") == "hello"
family = "\U0001F468‍\U0001F469‍\U0001F467"
assert clean(family) == family
assert clean(family, keep_emoji_joiners=False) == "\U0001F468\U0001F469\U0001F467"
assert clean("❤️") == "❤️"
assert looks_blank("ㅤ")
assert looks_blank("⠀\n⠀")
assert looks_blank(" ​ ")
assert not looks_blank("hiㅤ")
print("Python tests passed")
