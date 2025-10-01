import smtplib
from flask_mail import Message
from app import mail
from email.message import EmailMessage
from flask import current_app

def send_reset_password_email(user_email, password):
    msg = Message('Your Random Password', recipients=[user_email])
    msg.body = f"Your password is: {password}"
    mail.send(msg)


def send_forgot_password_email(user_email, new_password):
    msg = Message(
        subject="Password Reset Request",
        recipients=[user_email],
        body=f"Your new password is: {new_password}"
    )
    mail.send(msg)


def notify_via_email(recipients, subject, email_template):
    try:
        msg = EmailMessage()
        msg['From'] = current_app.config['MAIL_USERNAME']
        msg['To'] = recipients
        msg['Subject'] = subject

        msg.add_alternative(email_template, subtype='html')

        server = smtplib.SMTP(current_app.config['MAIL_SERVER'], int(current_app.config['MAIL_PORT']))
        server.ehlo()
        server.starttls()
        server.ehlo()
        server.login(current_app.config['MAIL_USERNAME'], current_app.config['MAIL_PASSWORD'])
        server.sendmail(current_app.config['MAIL_USERNAME'], recipients, msg.as_string())
        server.quit()

        # current_app.logger.info("Successfully sent mail to list: %s" % recipients)
    except Exception as e:
        # current_app.logger.error("Error while sending email {} cause of {}".format(subject, str(e)),
                                #  exc_info=True)
        print(e)
