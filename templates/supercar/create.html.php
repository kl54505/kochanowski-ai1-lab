<?php

/** @var \App\Model\Supercar $supercar */
/** @var \App\Service\Router $router */

$title = 'Create Supercar';
$bodyClass = 'edit';

ob_start(); ?>
    <h1>Create Supercar</h1>

    <form action="<?= $router->generatePath('supercar-create') ?>" method="post">
        <?php include __DIR__ . DIRECTORY_SEPARATOR . '_form.html.php'; ?>
        <button type="submit">Save</button>
    </form>

    <a href="<?= $router->generatePath('supercar-index') ?>">Back to list</a>

<?php $main = ob_get_clean();

include __DIR__ . DIRECTORY_SEPARATOR . '..' . DIRECTORY_SEPARATOR . 'base.html.php';