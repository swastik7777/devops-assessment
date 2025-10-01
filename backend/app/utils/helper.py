import random
import string


def generate_random_password(length=10):
    """Generate a random alphanumeric password"""
    chars = string.ascii_letters + string.digits
    return ''.join(random.choice(chars) for _ in range(length))
