<?php

/** @var \App\Model\Supercar $supercar */
/** @var \App\Service\Router $router */

$title = 'Supercar Details';
$bodyClass = 'show';

ob_start(); ?>
    <h1><?= $supercar->getBrand() ?> <?= $supercar->getModel() ?></h1>

    <article>
        <p><strong>Brand:</strong> <?= $supercar->getBrand() ?></p>
        <p><strong>Model:</strong> <?= $supercar->getModel() ?></p>
        <p><strong>Horsepower:</strong> <?= $supercar->getHorsepower() ?> HP</p>
        <p><strong>Year:</strong> <?= $supercar->getYear() ?></p>
        <p><strong>Price:</strong> <?= number_format($supercar->getPrice(), 0, ',', ' ') ?> PLN</p>
    </article>

    <ul class="action-list">
        <li><a href="<?= $router->generatePath('supercar-edit', ['id' => $supercar->getId()]) ?>">Edit</a></li>
        <li><a href="<?= $router->generatePath('supercar-delete', ['id' => $supercar->getId()]) ?>">Delete</a></li>
        <li><a href="<?= $router->generatePath('supercar-index') ?>">Back to list</a></li>
    </ul>

<?php $main = ob_get_clean();

include __DIR__ . DIRECTORY_SEPARATOR . '..' . DIRECTORY_SEPARATOR . 'base.html.php';